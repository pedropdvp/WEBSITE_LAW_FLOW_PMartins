@echo off
rem ---------------------------------------------------------------------------
rem  Escritório Exemplo: liga o site (http://localhost:3300) e o back-office
rem  (http://localhost:3300/admin) em desenvolvimento, com um duplo clique.
rem
rem  1. Liga o Docker Desktop, se estiver desligado, e espera que fique pronto.
rem  2. Liga a base de dados (PostgreSQL no Docker, porta 5460).
rem  3. Liga o servidor do site e do back-office numa janela propria
rem     ("Law Flow PMartins - servidor"). Fechar essa janela desliga o site.
rem  4. Abre o site e o back-office no navegador quando estiverem prontos.
rem  Se o servidor ja estiver ligado, so abre o navegador.
rem ---------------------------------------------------------------------------
chcp 65001 >nul
setlocal
title Law Flow PMartins - arranque
set "PASTA_SITE=%~dp0site"
set "URL=http://localhost:3300"
rem Os testes usam 127.0.0.1: o servidor so escuta neste computador (IPv4).
set "TESTE=http://127.0.0.1:3300"

echo.
echo  Escritório Exemplo - a ligar o site e o back-office
echo  ==========================================
echo.

rem --- Servidor ja ligado? Entao so abre o navegador.
curl.exe -s -o nul --max-time 5 "%TESTE%/" && goto abrir

rem --- 1. Docker Desktop
docker info >nul 2>&1
if not errorlevel 1 goto base_de_dados
echo  [1/3] A ligar o Docker Desktop...
if exist "%ProgramFiles%\Docker\Docker\Docker Desktop.exe" (
  start "" "%ProgramFiles%\Docker\Docker\Docker Desktop.exe"
) else (
  echo  ERRO: nao encontrei o Docker Desktop. Instale-o ou ligue-o a mao e volte a correr este ficheiro.
  pause
  exit /b 1
)
set /a ESPERA=0
:esperar_docker
timeout /t 3 /nobreak >nul
docker info >nul 2>&1
if not errorlevel 1 goto base_de_dados
set /a ESPERA+=3
if %ESPERA% lss 180 goto esperar_docker
echo  ERRO: o Docker Desktop nao ficou pronto em 3 minutos. Abra-o e volte a correr este ficheiro.
pause
exit /b 1

rem --- 2. Base de dados
:base_de_dados
echo  [1/3] Docker pronto.
echo  [2/3] A ligar a base de dados...
pushd "%PASTA_SITE%"
docker compose up -d postgres
if errorlevel 1 (
  echo  ERRO: nao foi possivel ligar a base de dados - docker compose falhou.
  popd
  pause
  exit /b 1
)

rem --- 3. Servidor do site e do back-office (janela propria, com o registo)
echo  [3/3] A ligar o servidor do site e do back-office...
start "Law Flow PMartins - servidor" /D "%PASTA_SITE%" cmd /k pnpm dev
popd

echo  A aguardar que o site responda. Normalmente 1 a 2 minutos; com o
echo  computador ocupado (logo depois de ligar) pode levar 10 minutos.
call :segundos INICIO
set "ESCUTOU="
set /a PROXIMO_AVISO=30
:esperar_site
timeout /t 5 /nobreak >nul
rem O servidor ja abriu a porta 3300? Se a fechar depois, parou com um erro.
netstat -ano | findstr /r /c:"127\.0\.0\.1:3300 .*LISTENING" >nul && set "ESCUTOU=1"
if defined ESCUTOU (
  netstat -ano | findstr /r /c:"127\.0\.0\.1:3300 .*LISTENING" >nul || goto servidor_parou
)
curl.exe -s -o nul --max-time 30 "%TESTE%/" && goto abrir
call :segundos AGORA
set /a PASSOU=AGORA-INICIO
if %PASSOU% lss 0 set /a PASSOU+=86400
if %PASSOU% geq %PROXIMO_AVISO% (
  echo    ... ainda a preparar o site ^(%PASSOU% s^)
  set /a PROXIMO_AVISO+=30
)
if %PASSOU% lss 900 goto esperar_site
echo  AVISO: o site ainda nao respondeu ao fim de 15 minutos.
echo  Veja a janela "Law Flow PMartins - servidor": se tiver um erro, envie-o ao Claude.
pause
exit /b 1

:servidor_parou
echo  ERRO: o servidor parou. Veja a mensagem na janela "Law Flow PMartins - servidor".
pause
exit /b 1

rem --- Segundos desde a meia-noite, para contar o tempo de espera.
:segundos
set "T=%TIME: =0%"
set /a "%1=(1%T:~0,2%-100)*3600+(1%T:~3,2%-100)*60+(1%T:~6,2%-100)"
exit /b 0

rem --- 4. Navegador
:abrir
echo.
echo  Pronto:
echo    Site:        %URL%
echo    Back-office: %URL%/admin
echo.
start "" "%URL%/"
start "" "%URL%/admin"
timeout /t 5 >nul
exit /b 0
