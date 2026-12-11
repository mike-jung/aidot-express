; Aidot Express 1.43.2 — NSIS handles installation; Electron handles first-run configuration.
; Database credentials are entered in the validated Electron setup window, where
; environment values are serialized consistently. Existing userData is preserved.
!macro customInstall
  WriteRegStr SHCTX "Software\Classes\AppUserModelId\${APP_ID}" "DisplayName" "${PRODUCT_NAME}"
  WriteRegStr SHCTX "Software\Classes\AppUserModelId\${APP_ID}" "IconUri" "$INSTDIR\resources\electron\build\tray.png"
  WriteRegStr SHCTX "Software\Classes\AppUserModelId\${APP_ID}" "IconBackgroundColor" "0"
  DetailPrint "First-run database and port setup opens in Aidot Express."
  DetailPrint "Configuration and logs: %APPDATA%\Aidot Express"
!macroend

!macro customUnInstall
  ReadRegStr $0 SHCTX "Software\Classes\AppUserModelId\${APP_ID}" "IconUri"
  ${If} $0 == "$INSTDIR\resources\electron\build\tray.png"
    DeleteRegValue SHCTX "Software\Classes\AppUserModelId\${APP_ID}" "DisplayName"
    DeleteRegValue SHCTX "Software\Classes\AppUserModelId\${APP_ID}" "IconUri"
    DeleteRegValue SHCTX "Software\Classes\AppUserModelId\${APP_ID}" "IconBackgroundColor"
    DeleteRegKey /ifempty SHCTX "Software\Classes\AppUserModelId\${APP_ID}"
  ${EndIf}
  ; Application data, credentials and workspace are intentionally preserved.
!macroend
