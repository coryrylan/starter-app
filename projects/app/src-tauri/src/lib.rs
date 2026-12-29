#[tauri::command]
fn get_runtime() -> &'static str {
    std::env::consts::OS
}

fn register_commands<R: tauri::Runtime>(builder: tauri::Builder<R>) -> tauri::Builder<R> {
    builder.invoke_handler(tauri::generate_handler![get_runtime])
}

pub fn run() {
    register_commands(tauri::Builder::default())
        .run(tauri::generate_context!())
        .expect("failed to run starter-app");
}

#[cfg(test)]
mod tests {
    use super::register_commands;
    use tauri::test::{get_ipc_response, mock_builder, INVOKE_KEY};
    use tauri::{ipc::CallbackFn, webview::InvokeRequest, WebviewWindowBuilder};

    #[test]
    fn runtime_command_reports_the_host_os_only_to_the_main_window() {
        let app = register_commands(mock_builder())
            .build(tauri::generate_context!(test = true))
            .unwrap();
        let main = WebviewWindowBuilder::from_config(&app, &app.config().app.windows[0])
            .unwrap()
            .build()
            .unwrap();
        let secondary = WebviewWindowBuilder::new(&app, "secondary", Default::default())
            .build()
            .unwrap();
        let url = if cfg!(windows) {
            "http://tauri.localhost"
        } else {
            "tauri://localhost"
        };
        let request = || InvokeRequest {
            cmd: "get_runtime".into(),
            callback: CallbackFn(0),
            error: CallbackFn(1),
            url: url.parse().unwrap(),
            body: Default::default(),
            headers: Default::default(),
            invoke_key: INVOKE_KEY.into(),
        };

        let response = get_ipc_response(&main, request()).unwrap();
        assert_eq!(
            response.deserialize::<String>().unwrap(),
            std::env::consts::OS
        );
        assert!(get_ipc_response(&secondary, request()).is_err());
    }
}
