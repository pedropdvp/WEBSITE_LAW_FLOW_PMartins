# -----------------------------------------------------------------------------
#  Escritório Exemplo: cria no Agendador de Tarefas do Windows a tarefa
#  "Website Standard - backup diario" (todos os dias às 13:00; se o computador estiver
#  desligado a essa hora, corre quando voltar a ligar) e faz já a primeira cópia.
#  Corre com Ativar-Backup-Diario.bat (duplo clique). Para desligar:
#  Agendador de Tarefas > "Website Standard - backup diario" > Eliminar.
# -----------------------------------------------------------------------------
$ErrorActionPreference = 'Stop'
$nome = 'Website Standard - backup diario'
$backup = Join-Path $PSScriptRoot 'backup-diario.ps1'

$acao = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$backup`""
$quando = New-ScheduledTaskTrigger -Daily -At '13:00'
$opcoes = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Hours 1)
Register-ScheduledTask -TaskName $nome -Description 'Cópia de segurança diária da base de dados e dos ficheiros do site Escritório Exemplo (30 dias em Código\backups).' -Action $acao -Trigger $quando -Settings $opcoes -Force | Out-Null

$info = Get-ScheduledTaskInfo -TaskName $nome
Write-Output "Backup diário ligado. Próxima cópia automática: $($info.NextRunTime)"
Write-Output 'A fazer já a primeira cópia...'
& $backup
