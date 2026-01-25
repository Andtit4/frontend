<template>
  <div
    :class="[
      'relative overflow-hidden rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1',
      gradientClass
    ]"
  >
    <!-- Background Pattern -->
    <div class="absolute inset-0 opacity-10">
      <svg class="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <circle cx="80" cy="20" r="30" :fill="iconBgColor" />
        <circle cx="20" cy="80" r="20" :fill="iconBgColor" />
      </svg>
    </div>

    <!-- Content -->
    <div class="relative z-10">
      <div class="flex items-start justify-between mb-4">
        <div>
          <p class="text-white/80 text-sm font-medium mb-1">{{ title }}</p>
          <h3 class="text-4xl font-extrabold text-white">{{ value }}</h3>
        </div>
        <div :class="['w-14 h-14 rounded-xl flex items-center justify-center', iconBgClass]">
          <component :is="icon" class="w-7 h-7 text-white" />
        </div>
      </div>

      <!-- Variation Badge -->
      <div v-if="variation" class="flex items-center gap-2">
        <span
          :class="[
            'inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold',
            variation > 0
              ? 'bg-white/20 text-white'
              : 'bg-red-500/20 text-red-100'
          ]"
        >
          <svg
            v-if="variation > 0"
            class="w-3 h-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 10l7-7m0 0l7 7m-7-7v18"></path>
          </svg>
          <svg
            v-else
            class="w-3 h-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path>
          </svg>
          {{ Math.abs(variation) }}%
        </span>
        <span class="text-white/70 text-xs">vs last month</span>
      </div>

      <!-- Subtitle -->
      <p v-if="subtitle" class="text-white/70 text-xs mt-2">{{ subtitle }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  title: string;
  value: string | number;
  icon: any;
  variation?: number;
  subtitle?: string;
  color?: 'purple' | 'blue' | 'green' | 'orange' | 'pink' | 'indigo';
}

const props = withDefaults(defineProps<Props>(), {
  color: 'purple',
  variation: undefined,
  subtitle: undefined,
});

const gradientClass = computed(() => {
  const gradients = {
    purple: 'bg-gradient-to-br from-[#9c1ffb] to-purple-700',
    blue: 'bg-gradient-to-br from-blue-500 to-cyan-600',
    green: 'bg-gradient-to-br from-green-500 to-emerald-600',
    orange: 'bg-gradient-to-br from-orange-500 to-amber-600',
    pink: 'bg-gradient-to-br from-pink-500 to-rose-600',
    indigo: 'bg-gradient-to-br from-indigo-500 to-blue-600',
  };
  return gradients[props.color];
});

const iconBgClass = computed(() => {
  return 'bg-white/20 backdrop-blur-sm';
});

const iconBgColor = computed(() => {
  return 'white';
});
</script>













