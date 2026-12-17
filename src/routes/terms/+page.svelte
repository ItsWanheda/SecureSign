<svelte:head>
  <title>Terms of Service — SecureSign template</title>
  <meta name="description" content="Terms of Service placeholder for SecureSign integrations." />
</svelte:head>

<script lang="ts">
  import AuthFrame from '#lib/components/AuthFrame.svelte';
</script>

<AuthFrame
  title="Terms of Service"
  subtitle="Starter placeholder — replace before launch"
  hideDemoNotice={true}
>
  <p class="field__help">
    SecureSign does not provide legal terms. Replace this placeholder with the Terms of Service
    that apply to your application before accepting real users.
  </p>
  <p class="field__help">
    The final document should identify the service operator, explain account responsibilities,
    describe acceptable use, and provide applicable contact and dispute information.
  </p>
  <p class="footnote"><a href="/sign-up" class="link">Return to account creation</a></p>
</AuthFrame>
