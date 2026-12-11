# -----------------------------------------------------------------------------
#  Escritório Exemplo: cópia de segurança diária (ambiente de desenvolvimento).
#
#  1. Base de dados: pg_dump do PostgreSQL no Docker (formato personalizado,
#     comprimido), verificado com pg_restore --list antes de ser aceite.
#  2. Ficheiros carregados no back-office: site/media e site/private-uploads
#     (documentos privados), num .zip.
#  3. Guarda em <Código>\backups\AAAA-MM-DD\ e apaga cópias com mais de 30 dias.
#  4. Regista tudo em <Código>\backups\backup.log.
#
#  As cópias têm dados pessoais: a pasta backups está fora do git (.gitignore)
#  e nunca deve ser enviada para o GitHub. Para restaurar, ver
#  scripts\restaurar-backup.ps1.
#
#  Em produção, as cópias diárias são feitas pelo alojamento (PostgreSQL gerido)
#  e pelo armazenamento dos ficheiros; este script é para o computador local.
# -----------------------------------------------------------------------------
$ErrorActionPreference = 'Stop'
$site = Split-Path -Parent $PSScriptRoot
$raiz = Split-Path -Parent $site
$pastaBackups = Join-Path $raiz 'backups'
$diasGuardados = 30
$hoje = Get-Date -Format 'yyyy-MM-dd'
$hora = Get-Date -Format 'HHmm'
$destino = Join-Path $pastaBackups $hoje
$log = Join-Path $pastaBackups 'backup.log'

New-Item -ItemType Directory -Force -Path $destino | Out-Null
function Registar([string]$texto) {
  $linha = "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')  $texto"
  Add-Content -Path $log -Value $linha -Encoding utf8
  Write-Output $linha
}

# Contentor da base de dados DESTE projeto: o serviço «postgres» do docker-compose.yml
# da pasta site (nunca um nome fixo: no mesmo computador corre também a base do MLB
# Legal, «site-postgres-1»). Liga-o se estiver parado.
function Obter-Contentor {
  Push-Location $site
  try {
    $id = docker compose ps -q postgres 2>$null
    if (-not $id) {
      docker compose up -d postgres | Out-Null
      Start-Sleep -Seconds 5
      $id = docker compose ps -q postgres 2>$null
    }
  } finally { Pop-Location }
  if (-not $id) { throw 'Não encontrei o contentor da base de dados deste projeto (docker compose, serviço postgres).' }
  return ($id | Select-Object -First 1).Trim()
}

try {
  # Docker e base de dados ligados? (liga a base de dados se o Docker estiver pronto)
  docker info *> $null
  if ($LASTEXITCODE -ne 0) { throw 'O Docker Desktop não está ligado; sem base de dados para copiar.' }
  $contentor = Obter-Contentor
  Registar "base de dados: contentor $(docker inspect -f '{{.Name}}' $contentor)"

  # 1. Base de dados
  $ficheiroBd = Join-Path $destino "website_lfp_$hoje`_$hora.dump"
  $tmp = "/tmp/wsb_backup_$hora.dump"
  docker exec $contentor sh -c "pg_dump -U `"`$POSTGRES_USER`" -d `"`$POSTGRES_DB`" -Fc -f $tmp"
  if ($LASTEXITCODE -ne 0) { throw 'pg_dump falhou.' }
  docker exec $contentor sh -c "pg_restore --list $tmp > /dev/null"
  if ($LASTEXITCODE -ne 0) { throw 'A cópia da base de dados não passou na verificação (pg_restore --list).' }
  docker cp "$($contentor):$tmp" $ficheiroBd | Out-Null
  docker exec $contentor rm -f $tmp | Out-Null
  $tamanho = (Get-Item $ficheiroBd).Length
  if ($tamanho -lt 1024) { throw "A cópia da base de dados está vazia ($tamanho bytes)." }
  Registar "OK base de dados: $ficheiroBd ($([math]::Round($tamanho / 1KB)) KB)"

  # 2. Ficheiros carregados (imagens, vídeos, PDF e documentos privados)
  $pastas = @('media', 'private-uploads') | ForEach-Object { Join-Path $site $_ } | Where-Object { Test-Path $_ }
  if ($pastas) {
    $zip = Join-Path $destino "ficheiros_$hoje`_$hora.zip"
    Compress-Archive -Path $pastas -DestinationPath $zip -CompressionLevel Optimal -Force
    Registar "OK ficheiros: $zip ($([math]::Round((Get-Item $zip).Length / 1MB, 1)) MB)"
  }

  # 3. Retenção: apaga as cópias com mais de $diasGuardados dias
  $limite = (Get-Date).AddDays(-$diasGuardados)
  Get-ChildItem $pastaBackups -Directory | Where-Object { $_.Name -match '^\d{4}-\d{2}-\d{2}$' -and [datetime]::ParseExact($_.Name, 'yyyy-MM-dd', $null) -lt $limite } | ForEach-Object {
    Remove-Item $_.FullName -Recurse -Force
    Registar "apagada cópia antiga: $($_.Name)"
  }
  exit 0
} catch {
  Registar "ERRO: $($_.Exception.Message)"
  exit 1
}
