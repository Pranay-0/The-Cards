package com.example.cardvault;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(TcgPeripheralPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
