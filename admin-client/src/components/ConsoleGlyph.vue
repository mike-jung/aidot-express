<script setup>
defineProps({ name: { type: String, required: true } });
</script>

<template>
  <svg class="console-glyph" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
       fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"
       stroke-linejoin="round" aria-hidden="true" focusable="false">
    <g v-if="name === 'home'">
      <path class="wash" d="m4.4 10.3 7.6-6.2 7.6 6.2v8.8H4.4z"/>
      <path d="m2.8 10.8 8-6.6a1.9 1.9 0 0 1 2.4 0l8 6.6M5.1 10.8v7.6a1.7 1.7 0 0 0 1.7 1.7h10.4a1.7 1.7 0 0 0 1.7-1.7v-7.6M10 20.1v-5.8h4v5.8"/>
    </g>
    <g v-else-if="name === 'ai-studio'">
      <path class="wash" d="m10 4 2.45 6.6L19 13l-6.55 2.4L10 22l-2.45-6.6L1 13l6.55-2.4z"/>
      <path d="m10 4 2.45 6.6L19 13l-6.55 2.4L10 22l-2.45-6.6L1 13l6.55-2.4zM19 1.7v6.6M15.7 5h6.6M20 17.8v3.5m-1.75-1.75h3.5"/>
    </g>
    <g v-else-if="name === 'product-license'">
      <path d="M10 17H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v7M6 7h10M6 11h3"/>
      <circle class="wash" cx="16" cy="14" r="4"/><path d="m13 17-1 5 4-2 4 2-1-5"/>
    </g>
    <g v-else-if="name === 'remote-support'">
      <rect class="wash" x="2.9" y="4.3" width="18.2" height="12.7" rx="2.3"/>
      <rect x="2.9" y="4.3" width="18.2" height="12.7" rx="2.3"/>
      <path d="M12 17.1v3.3m-3.5.1h7M8.3 10.4l2.1 2.1 4.6-4.6"/>
    </g>
    <g v-else-if="name === 'dashboard'">
      <path class="wash" d="M3.5 5h7v14h-7z"/>
      <rect x="3.2" y="4.4" width="17.6" height="15.2" rx="2.5"/>
      <path d="M10.1 4.4v15.2m3.1-10.5h4.3m-4.3 6.6 1.7-2.3 1.5.9 1.7-2.7"/>
    </g>
    <g v-else-if="name === 'monitoring'">
      <path class="wash" d="M3 5.5h18v9.1H3z"/>
      <path d="M3.3 10V6.6A1.7 1.7 0 0 1 5 4.9h14a1.7 1.7 0 0 1 1.7 1.7V10M3.3 15.5v.9A1.7 1.7 0 0 0 5 18.1h14a1.7 1.7 0 0 0 1.7-1.7v-.9M8.9 21h6.2M12 18.2V21M2.9 12.9h4.2L9.4 9l3.1 6.4 2.6-4.4 1.5 1.9h4.5"/>
    </g>
    <g v-else-if="name === 'integration-assistant'">
      <path class="wash" d="M14.2 2.5c.7 3.4 1.8 4.5 5.3 5.3-3.5.7-4.6 1.8-5.3 5.2-.8-3.4-1.9-4.5-5.3-5.2 3.4-.8 4.5-1.9 5.3-5.3Z"/>
      <path d="M14.2 2.5c.7 3.4 1.8 4.5 5.3 5.3-3.5.7-4.6 1.8-5.3 5.2-.8-3.4-1.9-4.5-5.3-5.2 3.4-.8 4.5-1.9 5.3-5.3Z"/>
      <path d="m8.9 10.6-2.2 2.2a2.7 2.7 0 0 0 3.8 3.8l2.1-2.1M8.7 16.1l-3.6 3.6a1.8 1.8 0 0 1-2.5 0"/>
    </g>
    <g v-else-if="name === 'controllers'">
      <rect class="wash" x="8.7" y="3.3" width="6.6" height="5.2" rx="1.3"/>
      <rect x="8.7" y="3.3" width="6.6" height="5.2" rx="1.3"/>
      <path d="M12 8.5v3.8m-7.1 3.2v-2a1.2 1.2 0 0 1 1.2-1.2h11.8a1.2 1.2 0 0 1 1.2 1.2v2"/>
      <rect x="2.3" y="15.5" width="5.2" height="4.9" rx="1.2"/><rect x="16.5" y="15.5" width="5.2" height="4.9" rx="1.2"/>
    </g>
    <g v-else-if="name === 'services'">
      <path class="wash" d="m3.4 7 8.6-4.3L20.6 7 12 11.3Z"/>
      <path d="m3.4 7 8.6-4.3L20.6 7 12 11.3ZM3.4 11.9l8.6 4.3 8.6-4.3m-17.2 5 8.6 4.3 8.6-4.3"/>
    </g>
    <g v-else-if="name === 'sqls'">
      <ellipse class="wash" cx="12" cy="5.7" rx="7.6" ry="2.9"/><ellipse cx="12" cy="5.7" rx="7.6" ry="2.9"/>
      <path d="M4.4 5.7v12.4c0 1.6 3.4 3 7.6 3s7.6-1.4 7.6-3V5.7m-15.2 6c0 1.6 3.4 3 7.6 3 1.3 0 2.6-.2 3.7-.4"/>
    </g>
    <g v-else-if="name === 'mci-controller-new'">
      <path class="wash" d="m11.6 8.3 4.1 4.1-3.4 3.3a2.9 2.9 0 0 1-4.1-4.1Z"/>
      <path d="m10.9 7.8 5.3 5.3m-4.9-4.9L7.7 12a3 3 0 0 0 4.3 4.3l3.7-3.7m-2.6-2.5 3.1-3.2m-.4 5.8 3.2-3.2m-10.5 6-3.7 3.8H2.8m15-15.1 1.8-1.8"/>
    </g>
    <g v-else-if="name === 'mci-templates'">
      <path class="wash" d="M6.2 3.3h8.4l3.8 3.8v3H6.2z"/>
      <path d="M14.2 3.3H7.3a1.7 1.7 0 0 0-1.7 1.7v14a1.7 1.7 0 0 0 1.7 1.7h9.4a1.7 1.7 0 0 0 1.7-1.7V7.4l-4.2-4.1Zm-.1.4v4.1h4.1m-8.5 5-2 2 2 2m4.6-4 2 2-2 2"/>
    </g>
    <g v-else-if="name === 'mci-abbreviations'">
      <path class="wash" d="M12 6.6c-2.3-1.8-5.2-2.3-8.6-1.8v12.9c3.2-.4 6.2.3 8.6 2Z"/>
      <path d="M12 6.6c-2.3-1.8-5.2-2.3-8.6-1.8v12.9c3.2-.4 6.2.3 8.6 2 2.4-1.7 5.4-2.4 8.6-2V4.8c-3.4-.5-6.3 0-8.6 1.8Zm0 0v13.1m3.1-13.9v4.6l1.5-1.2 1.4.6V5.2"/>
    </g>
    <g v-else-if="name === 'screen-projects'">
      <path class="wash" d="M3.1 4.5h17.8v4.2H3.1z"/>
      <rect x="3.1" y="4.3" width="17.8" height="15.4" rx="2.1"/>
      <path d="M3.1 9.1h17.8m-12 0v10.6m3.2-6.8h5.4m-5.4 3.2h3.1"/>
    </g>
    <g v-else-if="name === 'api-tester'">
      <path class="wash" d="m3.3 10.2 17.4-6.7-6.9 17.1-3.1-7.1Z"/>
      <path d="m3.3 10.2 17.4-6.7-6.9 17.1-3.1-7.1-7.4-3.3Zm7.4 3.3 5.7-5.4"/>
    </g>
    <g v-else-if="name === 'scenarios'">
      <path class="wash" d="M9.4 8.7v7.6l6.1-3.8Z"/>
      <rect x="5.3" y="5.4" width="15.5" height="14.2" rx="2.2"/>
      <path d="M2.9 15.7V6A3.1 3.1 0 0 1 6 2.9h10.1M10.3 9.3v6.6l5.4-3.3Z"/>
    </g>
    <g v-else-if="name === 'access-stats'">
      <path class="wash" d="M4.4 17.3 9 12.8l3.2 1.6 6.6-7v12.3H4.4Z"/>
      <path d="M3.7 4.6v14.2a1.7 1.7 0 0 0 1.7 1.7h14.9M6.7 14.7l4-4.2 3.6 2.3 6-7.1m-3.8 0h3.8v3.8"/>
    </g>
    <g v-else-if="name === 'logFiles'">
      <path class="wash" d="M3.2 9.1h17.6v8.6a1.8 1.8 0 0 1-1.8 1.8H5a1.8 1.8 0 0 1-1.8-1.8Z"/>
      <path d="M3.2 8.9V6.1a1.7 1.7 0 0 1 1.7-1.7h4.4l2.2 2.4h7.4a1.9 1.9 0 0 1 1.9 1.9v8.9a1.9 1.9 0 0 1-1.9 1.9H5.1a1.9 1.9 0 0 1-1.9-1.9V8.9Zm0 .6h17.6m-13.9 4h8.5m-8.5 2.9H12"/>
    </g>
    <g v-else-if="name === 'logs'">
      <path class="wash" d="M3.3 4.4h17.4v4.5H3.3z"/>
      <rect x="3.1" y="4.2" width="17.8" height="15.6" rx="2.2"/>
      <path d="M3.3 8.8h17.4m-13.9 3.3 2.2 1.9-2.2 2m5.4 0h4.4"/>
    </g>
    <g v-else-if="name === 'trace'">
      <circle class="wash" cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="2.7"/>
      <path d="M9 4.8a7.8 7.8 0 0 0-4.2 4.3m14.4 5.9a7.8 7.8 0 0 1-4.3 4.2M4.8 15a7.8 7.8 0 0 0 4.3 4.2m10.1-10.1A7.8 7.8 0 0 0 15 4.8M12 2.3v3.9m0 11.6v3.9m-9.7-9.7h3.9m11.6 0h3.9"/>
    </g>
    <g v-else-if="name === 'openapi'">
      <path class="wash" d="M8.8 3.6H6.3v5.6l-2.4 2.9 2.4 2.8v5.5h2.5z"/>
      <path d="M8.7 3.8H7.3c-1.5 0-1.9 1-1.9 2.6v2.7c0 1.4-.8 2.4-2.3 2.9 1.5.4 2.3 1.5 2.3 2.9v2.7c0 1.6.4 2.6 1.9 2.6h1.4m6.6-16.4h1.4c1.5 0 1.9 1 1.9 2.6v2.7c0 1.4.8 2.4 2.3 2.9-1.5.4-2.3 1.5-2.3 2.9v2.7c0 1.6-.4 2.6-1.9 2.6h-1.4m-5.4-7 4.2-2.4"/>
    </g>
    <g v-else-if="name === 'backup'">
      <path class="wash" d="M4.3 9.3h15.4v9.8H4.3z"/>
      <rect x="3.1" y="4.4" width="17.8" height="4.6" rx="1.2"/>
      <path d="M4.6 9v8.7a1.7 1.7 0 0 0 1.7 1.7h11.4a1.7 1.7 0 0 0 1.7-1.7V9m-10 3.9 2.6 2.5 2.6-2.5m-2.6.8V10"/>
    </g>
    <g v-else-if="name === 'security-review'">
      <path class="wash" d="M5 3.5h9l4 4v5H5Z"/>
      <path d="M9 21H5a1.4 1.4 0 0 1-1.4-1.4V4.4A1.4 1.4 0 0 1 5 3h9l4.2 4.2V10M14 3v4.5h4.2M7 8.5h3M7 12h4M7 15.5h1.5"/>
      <path d="m16.5 11 5 1.7v3.1c0 3.1-2.1 5.1-5 6.1-2.9-1-5-3-5-6.1v-3.1ZM14.3 16.2l1.6 1.6 2.9-3.2"/>
    </g>
    <g v-else-if="name === 'secure-columns'">
      <path class="wash" d="M12 2.8c2.1 1.7 4.6 2.8 7.5 3.2v4.7c0 5.1-3 8.6-7.5 10.5-4.5-1.9-7.5-5.4-7.5-10.5V6c2.9-.4 5.4-1.5 7.5-3.2Z"/>
      <path d="M12 2.8c2.1 1.7 4.6 2.8 7.5 3.2v4.7c0 5.1-3 8.6-7.5 10.5-4.5-1.9-7.5-5.4-7.5-10.5V6c2.9-.4 5.4-1.5 7.5-3.2ZM8.9 10.2v4.1m3.1-6.6v7.7m3.1-5.2v4.1"/>
    </g>
    <g v-else-if="name === 'ha'">
      <rect class="wash" x="3.1" y="4" width="6.8" height="12" rx="1.6"/>
      <rect x="3.1" y="4" width="6.8" height="12" rx="1.6"/><rect x="14.1" y="4" width="6.8" height="12" rx="1.6"/>
      <path d="M5.7 7.4h1.6m9.4 0h1.6M6.5 16v2.2a1.5 1.5 0 0 0 1.5 1.5h8a1.5 1.5 0 0 0 1.5-1.5V16"/>
    </g>
    <g v-else-if="name === 'users'">
      <circle class="wash" cx="9" cy="8" r="3.2"/><circle cx="9" cy="8" r="3.2"/>
      <path d="M3 19.5v-1.2a5.5 5.5 0 0 1 5.5-5.5h1a5.5 5.5 0 0 1 5.5 5.5v1.2m.3-14.2a3.2 3.2 0 0 1 .5 6.1m1.4 2a5.1 5.1 0 0 1 3.8 4.9v1.2"/>
    </g>
    <g v-else-if="name === 'api-users'">
      <circle class="wash" cx="8.6" cy="7.6" r="3.2"/><circle cx="8.6" cy="7.6" r="3.2"/>
      <path d="M2.9 19.1v-1.3a5.7 5.7 0 0 1 8.4-5m9.2-.3a3 3 0 0 1-3.8 3.8l-3.3 3.3h-2.6v-2.5l3.4-3.4a3 3 0 0 1 4.2-3.7"/>
    </g>
    <g v-else>
      <rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 9h8m-8 5h5"/>
    </g>
  </svg>
</template>

<style scoped>
.console-glyph { width: 1.2em; height: 1.2em; flex: none; display: inline-block; }
.wash { fill: currentColor; fill-opacity: .12; stroke: none; }
</style>
