; focus club Windows installer (per user, no admin needed)
Unicode true
SetCompressor /SOLID lzma
!include "MUI2.nsh"
Name "focus club"
OutFile "..\dist\focus-club-setup.exe"
InstallDir "$LOCALAPPDATA\Programs\focus club"
RequestExecutionLevel user
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\focus club.exe"
!define MUI_FINISHPAGE_RUN_TEXT "open focus club now"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
VIProductVersion "1.0.0.0"
VIAddVersionKey "ProductName" "focus club"
VIAddVersionKey "FileDescription" "focus club installer"
VIAddVersionKey "FileVersion" "1.0.0"
VIAddVersionKey "ProductVersion" "1.0.0"
VIAddVersionKey "CompanyName" "jess's focus club"
VIAddVersionKey "LegalCopyright" "jess's focus club"
Section "install"
  nsExec::Exec 'taskkill /f /im "focus club.exe"'
  SetOutPath "$INSTDIR"
  File /r "..\dist\win-unpacked\*.*"
  WriteUninstaller "$INSTDIR\uninstall focus club.exe"
  CreateShortcut "$SMPROGRAMS\focus club.lnk" "$INSTDIR\focus club.exe"
  CreateShortcut "$DESKTOP\focus club.lnk" "$INSTDIR\focus club.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\focusclub" "DisplayName" "focus club"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\focusclub" "DisplayIcon" "$INSTDIR\focus club.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\focusclub" "DisplayVersion" "1.0.0"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\focusclub" "Publisher" "jess's focus club"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\focusclub" "UninstallString" '"$INSTDIR\uninstall focus club.exe"'
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\focusclub" "NoModify" 1
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\focusclub" "NoRepair" 1
SectionEnd
Section "Uninstall"
  nsExec::Exec 'taskkill /f /im "focus club.exe"'
  Delete "$SMPROGRAMS\focus club.lnk"
  Delete "$DESKTOP\focus club.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\focusclub"
SectionEnd
