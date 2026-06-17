@echo off
#title SM Service Application

#REM 运行SM服务应用
javaw -jar sm-service.jar --spring.config.location=./config/application.yml > ./sm-service.log 2>&1

pause