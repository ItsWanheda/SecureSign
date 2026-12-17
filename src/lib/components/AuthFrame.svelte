<script lang="ts">
  import type { Snippet } from 'svelte';
  import Brand from './Brand.svelte';

  type Props = {
    title: string;
    subtitle: string;
    children: Snippet;
    hideDemoNotice?: boolean;
    skipTarget?: string;
  };

  let {
    title,
    subtitle,
    children,
    skipTarget = '#auth-content'
  }: Props = $props();
</script>

<a class="skip-link" href={skipTarget}>Skip to main content</a>

<main class="auth">
  <section class="card" aria-labelledby="auth-title">
    <Brand {title} {subtitle} />
    <div id={skipTarget.replace('#', '')} tabindex="-1">
      {@render children()}
    </div>
  </section>
</main>

<footer class="page-footer">
  <p>SecureSign · Authentication UI template</p>
</footer>
