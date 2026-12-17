import { createApp } from 'vue'
import App from './App.vue'
import { systemClock } from './clock'
import { provideDeps } from './deps'
import { scriptedDrawingCheck } from './drawing/drawingCheck'
import './style.css'

createApp(App).use(provideDeps, { clock: systemClock, drawingCheck: scriptedDrawingCheck(systemClock) }).mount('#app')
