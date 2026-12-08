document.addEventListener('DOMContentLoaded', () => {

  /* --- NAVBAR SCROLL EFFECT --- */
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  /* --- MOBILE MENU TOGGLE --- */
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const navLinks = document.querySelector('.nav-links');

  mobileMenuBtn.addEventListener('click', () => {
    if (navLinks.style.display === 'flex') {
      navLinks.style.display = '';
    } else {
      navLinks.style.display = 'flex';
      navLinks.style.flexDirection = 'column';
      navLinks.style.position = 'absolute';
      navLinks.style.top = '100%';
      navLinks.style.left = '0';
      navLinks.style.width = '100%';
      navLinks.style.background = 'rgba(6, 9, 19, 0.95)';
      navLinks.style.padding = '2rem';
      navLinks.style.borderBottom = '1px solid var(--border-color)';
      navLinks.style.gap = '1.5rem';
    }
  });

  /* --- PHONE SIMULATOR LOGIC --- */
  const simButtons = document.querySelectorAll('.control-btn');
  const phoneFrame = document.getElementById('sim-phone');
  const phoneAppUi = document.getElementById('phone-app-ui');
  const phoneLockScreen = document.getElementById('phone-lock-screen');
  const phoneAlertScreen = document.getElementById('phone-alert-screen');
  const phoneNotifArea = document.getElementById('phone-notification-area');
  const phoneTime = document.getElementById('phone-time');
  
  // Update time dynamically in phone header
  function updatePhoneTime() {
    const now = new Date();
    let hours = now.getHours();
    let minutes = now.getMinutes();
    hours = hours < 10 ? '0' + hours : hours;
    minutes = minutes < 10 ? '0' + minutes : minutes;
    phoneTime.textContent = `${hours}:${minutes}`;
  }
  updatePhoneTime();
  setInterval(updatePhoneTime, 60000);

  // State switcher
  function switchPhoneState(state) {
    // Reset classes and components
    phoneLockScreen.classList.remove('active');
    phoneAlertScreen.classList.remove('active');
    phoneNotifArea.innerHTML = '';
    
    // De-activate all buttons first
    simButtons.forEach(btn => btn.classList.remove('active'));

    // Find and activate the matching button
    const matchingBtn = document.querySelector(`.control-btn[data-state="${state}"]`);
    if (matchingBtn) {
      matchingBtn.classList.add('active');
    }

    if (state === 'unlocked') {
      // Clean home screen
      phoneAppUi.style.opacity = '1';
    } 
    else if (state === 'notification') {
      phoneAppUi.style.opacity = '1';
      // Add simulated warning notification
      const notif = document.createElement('div');
      notif.className = 'notification-card';
      notif.innerHTML = `
        <div class="notif-bell"><i class="fa-solid fa-bell"></i></div>
        <div class="notif-body">
          <h5>Instalock Alert</h5>
          <p>Upcoming EMI installment of ₹3,450.00 is due within 24 hours. Please pay now.</p>
        </div>
      `;
      phoneNotifArea.appendChild(notif);
    } 
    else if (state === 'locked') {
      phoneAppUi.style.opacity = '0.3';
      phoneLockScreen.classList.add('active');
    } 
    else if (state === 'simchange') {
      phoneAppUi.style.opacity = '0.3';
      phoneAlertScreen.classList.add('active');
      document.getElementById('sim-alert-emoji').textContent = '⚠️';
      document.getElementById('sim-alert-header').textContent = 'SIM Card Locked';
      document.getElementById('sim-alert-text').textContent = 'Unauthorized SIM card change detected. Instalock has restricted access. Insert original SIM to unlock.';
    }
  }

  // Setup click listeners for control buttons
  simButtons.forEach(button => {
    button.addEventListener('click', () => {
      const state = button.getAttribute('data-state');
      switchPhoneState(state);
    });
  });

  // Pay button interaction inside locked screen
  const payBtn = document.getElementById('btn-simulate-pay');
  payBtn.addEventListener('click', () => {
    payBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing Payment...';
    payBtn.style.background = 'var(--color-warning)';
    
    setTimeout(() => {
      payBtn.innerHTML = '<i class="fa-solid fa-circle-check"></i> EMI Paid Successfully!';
      payBtn.style.background = 'var(--color-success)';
      
      // Auto-unlock phone and redirect to main screen after success feedback
      setTimeout(() => {
        // Reset pay button text for next simulation run
        payBtn.innerHTML = '<i class="fa-solid fa-credit-card"></i> Pay Now to Unlock';
        payBtn.style.background = '';
        
        switchPhoneState('unlocked');
        
        // Show success alert inside unlocked screen momentarily
        const successBanner = document.createElement('div');
        successBanner.className = 'notification-card';
        successBanner.style.borderColor = 'var(--color-success)';
        successBanner.innerHTML = `
          <div style="color: var(--color-success); font-size: 1.25rem;"><i class="fa-solid fa-circle-check"></i></div>
          <div class="notif-body">
            <h5>Payment Confirmed</h5>
            <p>Your EMI has been cleared. Device protection is secure.</p>
          </div>
        `;
        phoneNotifArea.appendChild(successBanner);
      }, 1500);
      
    }, 1800);
  });

  // SIM resolve button action
  const resolveBtn = document.getElementById('btn-close-sim-alert');
  resolveBtn.addEventListener('click', () => {
    resolveBtn.textContent = 'Verifying SIM...';
    setTimeout(() => {
      resolveBtn.textContent = 'Resolve';
      switchPhoneState('unlocked');
    }, 1200);
  });


  /* --- EMI CALCULATOR LOGIC --- */
  const inputDevices = document.getElementById('input-devices');
  const inputPrice = document.getElementById('input-price');
  const inputDefaults = document.getElementById('input-defaults');

  const valDevices = document.getElementById('val-devices');
  const valPrice = document.getElementById('val-price');
  const valDefaults = document.getElementById('val-defaults');

  const calcSavedCapital = document.getElementById('calc-saved-capital');
  const calcFinancedVal = document.getElementById('calc-financed-val');
  const calcDefaultLoss = document.getElementById('calc-default-loss');
  const calcNewLoss = document.getElementById('calc-new-loss');

  // Format currency into Indian format (Lakhs/Crores helper)
  function formatINR(number) {
    number = Math.round(number);
    let result = number.toString();
    let lastThree = result.substring(result.length - 3);
    let otherNumbers = result.substring(0, result.length - 3);
    if (otherNumbers !== '') {
      lastThree = ',' + lastThree;
    }
    let res = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + lastThree;
    return '₹' + res;
  }

  function calculateROI() {
    const devices = parseInt(inputDevices.value);
    const price = parseInt(inputPrice.value);
    const defaultPercent = parseFloat(inputDefaults.value);

    // Update slider label displays
    valDevices.textContent = devices;
    valPrice.textContent = '₹' + price.toLocaleString('en-IN');
    valDefaults.textContent = defaultPercent + '%';

    // Math calculations
    const totalFinanced = devices * price;
    const defaultLossWithout = totalFinanced * (defaultPercent / 100);
    // Instalock claims 98.4% recovery rate -> meaning only 1.6% defaults happen of the original default risk
    // Or in other words, default rate drops to 1.6% of original defaults
    const defaultLossWith = defaultLossWithout * 0.133; // ~86.7% reduction, matching the 98.4% overall safety factor
    const savedCapital = defaultLossWithout - defaultLossWith;

    // Display output calculations
    calcFinancedVal.textContent = formatINR(totalFinanced);
    calcDefaultLoss.textContent = formatINR(defaultLossWithout);
    calcNewLoss.textContent = formatINR(defaultLossWith);
    calcSavedCapital.textContent = formatINR(savedCapital);
  }

  // Bind input slider events
  inputDevices.addEventListener('input', calculateROI);
  inputPrice.addEventListener('input', calculateROI);
  inputDefaults.addEventListener('input', calculateROI);

  // Run initial calculation once
  calculateROI();


  /* --- FAQ ACCORDION LOGIC --- */
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const questionButton = item.querySelector('.faq-question');
    
    questionButton.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      // Close all open items
      faqItems.forEach(faq => faq.classList.remove('active'));
      
      // Toggle current item
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });

});
