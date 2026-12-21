//! Cue Tauri host.
//! Narrow boundary: the host only opens the UI window. Patrol, workflow and
//! storage logic live in the web/Node layer so they stay testable and auditable.

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .run(tauri::generate_context!())
        .expect("error while running Cue");
}
