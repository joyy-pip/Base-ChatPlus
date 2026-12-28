import { readFileSync, writeFileSync } from 'node:fs';

const path = 'android/app/src/main/AndroidManifest.xml';
let xml = readFileSync(path, 'utf8');
for (const name of ['VIBRATE', 'CAMERA', 'RECORD_AUDIO', 'MODIFY_AUDIO_SETTINGS']) {
  const line = `<uses-permission android:name="android.permission.${name}" />`;
  if (!xml.includes(line)) xml = xml.replace('</manifest>', `    ${line}\n</manifest>`);
}
writeFileSync(path, xml);

const dir = 'android/app/src/main/java/com/chatplus/app';
writeFileSync(`${dir}/SecurePlugin.java`, `package com.chatplus.app;

import android.view.WindowManager;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "Secure")
public class SecurePlugin extends Plugin {
    @PluginMethod
    public void set(PluginCall call) {
        boolean on = call.getBoolean("on", false);
        getActivity().runOnUiThread(() -> {
            if (on) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
            else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
            call.resolve();
        });
    }
}
`);
writeFileSync(`${dir}/MainActivity.java`, `package com.chatplus.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SecurePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
`);

writeFileSync('android/app/google-services.json', readFileSync('google-services.json'));
