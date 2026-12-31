#ifndef AppVersion
  #error Run npm run setup to supply the package version.
#endif

[Setup]
AppId=com.electron.translateease
AppName=TranslateEase
AppVersion={#AppVersion}
VersionInfoVersion={#AppVersion}
DefaultDirName={localappdata}\Programs\TranslateEase
DisableDirPage=no
AllowRootDirectory=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
OutputDir=dist
OutputBaseFilename=TranslateEaseSetup.{#AppVersion}
SetupIconFile=icon.ico
UninstallDisplayIcon={app}\TranslateEase.exe
CloseApplications=yes
CloseApplicationsFilter=TranslateEase.exe
RestartApplications=no
Compression=lzma2/normal
SolidCompression=no

[Tasks]
Name: desktop; Description: "{cm:CreateDesktopIcon}"
Name: startmenu; Description: "Create a Start Menu shortcut"

[Files]
Source: "dist\win-unpacked\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs

[Icons]
Name: "{userdesktop}\TranslateEase"; Filename: "{app}\TranslateEase.exe"; Tasks: desktop
Name: "{userprograms}\TranslateEase"; Filename: "{app}\TranslateEase.exe"; Tasks: startmenu

[Code]
procedure GuardRoot;
var
  Dir: String;
begin
  Dir := ExpandFileName(WizardForm.DirEdit.Text);
  if CompareText(AddBackslash(Dir), AddBackslash(ExtractFileDrive(Dir))) = 0 then
    WizardForm.DirEdit.Text := AddBackslash(Dir) + 'TranslateEase';
end;

procedure InitializeWizard;
begin
  GuardRoot;
end;

function NextButtonClick(CurPageID: Integer): Boolean;
begin
  if CurPageID = wpSelectDir then GuardRoot;
  Result := True;
end;
