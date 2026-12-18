Unicode true
!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "x64.nsh"
!include "FileFunc.nsh"
Name "Aidot Express Server ${VERSION} (${EDITION})"
VIProductVersion "${VERSION}.0"
VIAddVersionKey /LANG=1033 "CompanyName" "Aidot Link Co., Ltd."
VIAddVersionKey /LANG=1033 "LegalCopyright" "Copyright 2026 Aidot Link Co., Ltd."
VIAddVersionKey /LANG=1033 "ProductName" "Aidot Express Server (${EDITION})"
VIAddVersionKey /LANG=1033 "ProductVersion" "${VERSION}.0"
VIAddVersionKey /LANG=1033 "FileDescription" "Aidot Express Server ${VERSION} (${EDITION}) Setup"
VIAddVersionKey /LANG=1033 "FileVersion" "${VERSION}.0"
OutFile "${OUTPUT_FILE}"
InstallDir "$PROGRAMFILES64\AidotExpressServer-${EDITION}\${VERSION}"
RequestExecutionLevel admin
SetCompressor /SOLID lzma
!define MUI_ABORTWARNING
!insertmacro MUI_PAGE_WELCOME
!define MUI_PAGE_CUSTOMFUNCTION_LEAVE CheckServerDirectory
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_FUNCTION ConfigureDatabase
!define MUI_FINISHPAGE_RUN_TEXT "$(DB_SETUP_ACTION)"
!define MUI_FINISHPAGE_TEXT "$(DB_SETUP_FINISH)"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Korean"
!insertmacro MUI_LANGUAGE "English"
LangString DB_SETUP_ACTION ${LANG_KOREAN} "지금 데이터베이스 설정"
LangString DB_SETUP_ACTION ${LANG_ENGLISH} "Set up database now"
LangString DB_SETUP_FINISH ${LANG_KOREAN} "서버 파일을 설치했습니다.$\r$\n$\r$\n새로 설치하는 경우 데이터베이스를 선택한 뒤 화면에 표시되는 명령으로 서비스를 시작하세요.$\r$\n$\r$\n나중에 설정하려면 아래 선택을 해제하세요. 기존 설정과 데이터는 유지됩니다."
LangString DB_SETUP_FINISH ${LANG_ENGLISH} "Server files are installed.$\r$\n$\r$\nFor a new server, choose a database and follow the service startup instructions. Clear the checkbox to configure later. Existing settings and data are preserved."
LangString DB_SETUP_ERROR ${LANG_KOREAN} "설정 창을 열지 못했습니다. 관리자 PowerShell에서 설치 폴더의 setup-db.ps1 -Service를 실행하세요."
LangString DB_SETUP_ERROR ${LANG_ENGLISH} "Open the installation folder in administrator PowerShell and run .\setup-db.ps1 -Service."
LangString DB_SETUP_PATH ${LANG_KOREAN} "서비스를 설치하려면 64비트 Program Files 아래의 새 폴더를 선택하세요."
LangString DB_SETUP_PATH ${LANG_ENGLISH} "Select a new server directory under 64-bit Program Files."
Function CheckServerDirectory
  ; NSIS GetFullPathName can return an empty string when parent directories
  ; are missing. Normalize without creating any directories before approval.
  StrCpy $0 "$INSTDIR"
  System::Call 'kernel32::GetFullPathNameW(w r0, i ${NSIS_MAX_STRLEN}, w .r1, p 0) i .r7'
  IntCmp $7 0 badpath badpath
  IntCmp $7 ${NSIS_MAX_STRLEN} badpath 0 badpath
  StrCpy $2 "$PROGRAMFILES64\"
  StrLen $3 "$2"
  StrCpy $4 "$1" $3
  ${If} $4 != $2
  ${OrIf} $1 == $2
  ${OrIf} $1 == "$PROGRAMFILES64"
    Goto badpath
  ${EndIf}
  ; Do not follow a directory junction outside the approved target tree.
  StrCpy $8 "$1"
  ${DoWhile} $8 != "$PROGRAMFILES64"
    StrLen $7 "$8"
    IntCmp $7 $3 badpath badpath
    System::Call 'kernel32::GetFileAttributesW(w r8) i .r9 ?e'
    Pop $7
    ${If} $9 == -1
      ${If} $7 != 2
      ${AndIf} $7 != 3
        Goto badpath
      ${EndIf}
    ${Else}
      IntOp $7 $9 & 0x410
      IntCmp $7 0x10 0 badpath badpath
    ${EndIf}
    ${GetParent} "$8" $8
  ${Loop}
  ; Service installation applies an ACL to this entire tree. Never merge it
  ; into an unrelated product folder selected in the directory picker.
  IfFileExists "$1\*" 0 pathok
  ClearErrors
  FindFirst $5 $6 "$1\*"
  IfErrors badpath
  ${DoWhile} $6 != ""
    ${If} $6 != "."
    ${AndIf} $6 != ".."
      FindClose $5
      Goto badpath
    ${EndIf}
    FindNext $5 $6
  ${Loop}
  FindClose $5
  pathok:
  ClearErrors
  StrCpy $INSTDIR "$1"
  Return
  badpath:
  IfSilent +2
  MessageBox MB_ICONSTOP "$(DB_SETUP_PATH)"
  Abort
FunctionEnd
Function ConfigureDatabase
  IfSilent done
  ClearErrors
  ExecWait '"$WINDIR\Sysnative\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -NonInteractive -STA -WindowStyle Hidden -ExecutionPolicy Bypass -File "$INSTDIR\setup-db.ps1" -Service' $0
  ${If} ${Errors}
  ${OrIf} $0 != 0
    MessageBox MB_ICONEXCLAMATION "$(DB_SETUP_ERROR)"
  ${EndIf}
  done:
FunctionEnd
Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "This installer requires 64-bit Windows."
    Abort
  ${EndIf}
  SetRegView 64
FunctionEnd
Section "Install server files"
  IfSilent 0 +2
  Call CheckServerDirectory
  IfFileExists "$INSTDIR\SERVER_MANIFEST.json" 0 +3
    MessageBox MB_ICONSTOP "This version directory already exists. Choose a new directory; existing files are preserved."
    Abort
  SetOutPath "$INSTDIR"
  File /r "${RELEASE_DIR}\*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  SetShellVarContext all
  CreateDirectory "$SMPROGRAMS\Aidot Express Server (${EDITION})"
  CreateShortCut "$SMPROGRAMS\Aidot Express Server (${EDITION})\Server instructions.lnk" "$INSTDIR\README.md"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\AidotExpressServer-${EDITION}-${VERSION}" "DisplayName" "Aidot Express Server ${VERSION} (${EDITION})"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\AidotExpressServer-${EDITION}-${VERSION}" "UninstallString" '$\"$INSTDIR\Uninstall.exe$\"'
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\AidotExpressServer-${EDITION}-${VERSION}" "DisplayVersion" "${VERSION}"

SectionEnd
Section "Uninstall"
  SetRegView 64
  nsExec::ExecToLog '"$WINDIR\Sysnative\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "$INSTDIR\service\uninstall.ps1" -RemoveFiles'
  Pop $0
  ${If} $0 != 0
    MessageBox MB_ICONSTOP "Service removal failed. No further files will be removed; see the installation log."
    Abort
  ${EndIf}
  SetShellVarContext all
  Delete "$SMPROGRAMS\Aidot Express Server (${EDITION})\Server instructions.lnk"
  RMDir "$SMPROGRAMS\Aidot Express Server (${EDITION})"
  DeleteRegKey HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\AidotExpressServer-${EDITION}-${VERSION}"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
SectionEnd
