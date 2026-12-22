// Menos movimiento: las animaciones saltan al final. No se anulan, para que la página reciba sus eventos de fin.
nookStyle(
  "motion",
  false,
  "*,*::before,*::after{animation-duration:.01ms!important;animation-delay:0s!important;animation-iteration-count:1!important;" +
    "transition-duration:.01ms!important;transition-delay:0s!important;scroll-behavior:auto!important}",
  "nook-motion"
);
