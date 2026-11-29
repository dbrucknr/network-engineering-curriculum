import DefaultTheme from "vitepress/theme"
import RouteTool from "./components/RouteTool.vue"
import PingSimulator from "./components/PingSimulator.vue"
import SwitchSimulator from "./components/SwitchSimulator.vue"
import "./custom.css"

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("RouteTool", RouteTool)
    app.component("PingSimulator", PingSimulator)
    app.component("SwitchSimulator", SwitchSimulator)
  },
}
