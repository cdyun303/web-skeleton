<template>
  <div class="mb-7 sm:mx-auto sm:w-full">
    <h2 class="text-foreground font-600 mb-3 text-3xl leading-9 tracking-tight">
      <slot></slot>
    </h2>

    <p class="text-muted-foreground lg:text-md text-sm">
      <slot name="desc"></slot>
    </p>
  </div>
</template>
