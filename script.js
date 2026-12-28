// Small enhancements: header shadow on scroll and smooth in-page focus handling
(function () {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 8) {
      header.style.boxShadow = '0 8px 24px rgba(82, 70, 58, 0.06)';
      header.style.background = 'rgba(247, 243, 238, 0.72)';
    } else {
      header.style.boxShadow = 'none';
      header.style.background = 'rgba(247, 243, 238, 0.55)';
    }
  };

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();
