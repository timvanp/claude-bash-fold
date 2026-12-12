export type IsOpen = boolean

declare module 'claude-code' {
  interface PluginState {
    'bash-fold': { isOpen: StateFamily<IsOpen> }
  }
}
