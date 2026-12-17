import { createApp } from 'vue'
import App from './App.vue'
import { systemClock } from './clock'
import { provideDeps } from './deps'
import './style.css'

createApp(App).use(provideDeps, { clock: systemClock }).mount('#app')
