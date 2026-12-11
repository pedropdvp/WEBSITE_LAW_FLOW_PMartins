@echo off
rem ---------------------------------------------------------------------------
rem  Escritório Exemplo: liga a copia de seguranca diaria (base de dados + ficheiros).
rem  Duplo clique uma vez. Cria a tarefa "Website Standard - backup diario" no
rem  Agendador de Tarefas (todos os dias as 13:00) e faz ja a primeira copia.
rem  As copias ficam 30 dias em Codigo\backups (fora do git).
rem ---------------------------------------------------------------------------
title Website Standard - ativar backup diario
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0site\scripts\ativar-backup-diario.ps1"
if errorlevel 1 echo ERRO: veja a mensagem acima.
pause
