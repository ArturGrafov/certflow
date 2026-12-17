import { enableAutoUnmount } from '@vue/test-utils'
import { afterEach } from 'vitest'

// Every mountApp() attaches to document.body; tear it down between tests.
enableAutoUnmount(afterEach)
