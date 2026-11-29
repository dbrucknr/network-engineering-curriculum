import DefaultTheme from "vitepress/theme"
import { onContentUpdated } from "vitepress"
import RouteTool from "./components/RouteTool.vue"
import PingSimulator from "./components/PingSimulator.vue"
import SwitchSimulator from "./components/SwitchSimulator.vue"
import { decorateTerminals } from "./terminals.js"
import "./custom.css"

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("RouteTool", RouteTool)
    app.component("PingSimulator", PingSimulator)
    app.component("SwitchSimulator", SwitchSimulator)
  },
  setup() {
    // Runs on first load and after every page change.
    onContentUpdated(decorateTerminals)
  },
}
