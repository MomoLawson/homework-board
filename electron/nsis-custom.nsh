; 卸载时询问是否同时删除作业数据与应用设置；默认保留。
!macro customUnInstall
  ${if} ${isUpdated}
  ${else}
    MessageBox MB_ICONQUESTION|MB_YESNO|MB_DEFBUTTON2 "是否同时删除作业数据和作业板应用设置？$\r$\n$\r$\n选择“否”将保留数据，方便以后重新使用。" IDYES deleteData IDNO keepData
    keepData:
      Goto done
    deleteData:
      RMDir /r "$APPDATA\作业板"
    done:
  ${endIf}
!macroend
