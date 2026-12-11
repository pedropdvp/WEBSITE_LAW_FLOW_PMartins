# -----------------------------------------------------------------------------
#  Escritório Exemplo: restaurar uma cópia de segurança da base de dados.
#
#  Uso (na pasta site):
#    powershell -ExecutionPolicy Bypass -File scripts\restaurar-backup.ps1 -Ficheiro ..\backups\2026-10-29\website_lfp_2026-10-29_1300.dump
#
#  ATENÇÃO: substitui TODO o conteúdo atual da base de dados pelo da cópia.
#  Antes de restaurar, faz automaticamente uma cópia do estado atual. Pare o
#  servidor do site (feche a janela "Website Standard - servidor") antes de restaurar.
# -----------------------------------------------------------------------------
param([Parameter(Mandatory = $true)][string]$Ficheiro)
$ErrorActionPreference = 'Stop'
if (-not (Test-Path $Ficheiro)) { throw "Não encontrei a cópia: $Ficheiro" }

# Contentor da base de dados DESTE projeto (serviço «postgres» do docker-compose.yml da
# pasta site), nunca um nome fixo: no mesmo computador corre também a base do MLB Legal.
$site = Split-Path -Parent $PSScriptRoot
Push-Location $site
try { $contentor = (docker compose ps -q postgres 2>$null | Select-Object -First 1) } finally { Pop-Location }
if (-not $contentor) { throw 'A base de dados deste projeto não está ligada (docker compose up -d postgres, na pasta site).' }
$contentor = $contentor.Trim()
$nome = docker inspect -f '{{.Name}}' $contentor
$base = docker exec $contentor sh -c 'echo $POSTGRES_DB'
Write-Output "Base de dados de destino: $base (contentor $nome)"
$resposta = Read-Host "Isto substitui a base de dados atual pela cópia '$Ficheiro'. Escreva RESTAURAR para continuar"
if ($resposta -ne 'RESTAURAR') { Write-Output 'Cancelado. Nada foi alterado.'; exit 1 }

# Cópia do estado atual, por precaução
& (Join-Path $PSScriptRoot 'backup-diario.ps1')
if ($LASTEXITCODE -ne 0) { throw 'Não foi possível copiar o estado atual; restauro cancelado.' }

docker cp $Ficheiro "$($contentor):/tmp/restaurar.dump" | Out-Null
docker exec $contentor sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists --no-owner /tmp/restaurar.dump'
$codigo = $LASTEXITCODE
docker exec $contentor rm -f /tmp/restaurar.dump | Out-Null
if ($codigo -ne 0) { throw 'pg_restore terminou com erros. A cópia do estado anterior está em backups.' }
Write-Output 'Base de dados restaurada. Volte a ligar o site com Iniciar-Website-Standard.bat.'
