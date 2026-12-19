// Korean and English text in the order expected by the local translation helper.
export default {
  msgProductionAndServerServicesRequireHTTPS: ['운영 환경과 서버 서비스에는 HTTPS가 필요합니다.', 'Production and server services require HTTPS.'],
  msgTheMainAndControlListenersMustBothUse: ['HTTP 시험은 메인 서버와 관리 서버가 모두 이 PC에서만 접속을 받을 때 가능합니다.', 'The main and control listeners must both use loopback for HTTP testing.'],
  msgTheCurrentAuthenticationOrEncryptionPolicyRequiresHTTPS: ['현재 인증 또는 암호화 정책에 HTTPS가 필요합니다.', 'The current authentication or encryption policy requires HTTPS.'],
  msgLocalHTTPTestingIsSavedRestartTheEntire: ['HTTP 시험 설정을 저장했습니다. 전체 재시작 후 적용됩니다.', 'Local HTTP testing is saved. Restart the entire application to apply it.'],
  msgLocalHTTPTrafficRemainsUnencryptedUntilYouRestore: ['이 PC에서만 HTTP로 시험합니다. 복구할 때까지 통신 내용이 암호화되지 않습니다. 기존 인증서는 보관합니다.', 'Local HTTP traffic remains unencrypted until you restore HTTPS. Your existing certificate is kept.'],
  msgIWillUseTestDataAndAccountsOnly: ['시험용 계정과 데이터만 사용하고 시험이 끝나면 HTTPS를 복구하겠습니다.', 'I will use test data and accounts only, then restore HTTPS.'],
  msgTurnThisOffToTestHTTPOnThis: ['이 PC에서 HTTP를 시험하려면 HTTPS 사용을 끄세요.', 'Turn this off to test HTTP on this PC.'],
  msgHTTPIsSavedSwitchToHTTPSThenRestart: ['저장된 설정은 HTTP입니다. HTTPS로 전환한 뒤 앱 전체를 다시 시작하세요.', 'HTTP is saved. Switch to HTTPS, then restart the entire application.'],
  msgRestoreHTTPSWithTheSavedCertificate: ['기존 인증서로 HTTPS 복구', 'Restore HTTPS with the saved certificate'],
  msgGenerateACertificateBelowOrEnableHTTPSAnd: ['아래에서 인증서를 생성하거나 HTTPS 사용을 켜고 인증서 경로를 입력하세요.', 'Generate a certificate below, or enable HTTPS and set the certificate paths.'],
  msgSaveLocalHTTPTestSettings: ['HTTP 시험 설정 저장', 'Save local HTTP test settings'],
};
