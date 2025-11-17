// Smooth scroll for internal links
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const targetId = link.getAttribute('href');
    if (!targetId || targetId === '#') return;
    const el = document.querySelector(targetId);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // close mobile menu after click
    navLinks.classList.remove('show');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

// Active link highlighting on scroll
const sections = [...document.querySelectorAll('main[id], section[id]')];
const navAnchors = [...document.querySelectorAll('.nav-links a')];
const activate = id => {
  navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
};
const obs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) activate(entry.target.id);
  });
}, { rootMargin: '-50% 0px -45% 0px', threshold: 0.01 });
sections.forEach(s => obs.observe(s));

// Mobile nav
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
navToggle?.addEventListener('click', () => {
  const expanded = navToggle.getAttribute('aria-expanded') === 'true';
  navToggle.setAttribute('aria-expanded', String(!expanded));
  navLinks.classList.toggle('show');
});

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Works Slider
document.addEventListener('DOMContentLoaded', () => {
  const sliderContainer = document.querySelector('.works-slider-container');
  const slider = document.getElementById('worksSlider');
  
  if (!sliderContainer || !slider) return;
  
  const works = slider.querySelectorAll('.work');
  if (works.length === 0) return;
  
  let currentIndex = 0;
  let animationFrameId = null;
  const totalItems = works.length;
  
  // 반응형 itemsPerView 계산
  const getItemsPerView = () => {
    const width = window.innerWidth;
    if (width <= 680) return 1;
    if (width <= 960) return 2;
    return 3;
  };
  
  const getMaxIndex = () => {
    const itemsPerView = getItemsPerView();
    return Math.max(0, totalItems - itemsPerView);
  };
  
  // 각 work의 너비 계산 및 초기 위치 설정
  const updateWorkWidth = () => {
    const itemsPerView = getItemsPerView();
    const containerWidth = sliderContainer.offsetWidth;
    const gap = 18;
    const workWidth = (containerWidth - (gap * (itemsPerView - 1))) / itemsPerView;
    
    works.forEach(work => {
      work.style.width = `${workWidth}px`;
      work.style.minWidth = `${workWidth}px`;
    });
    
    // 현재 인덱스가 최대값을 초과하지 않도록 조정
    const maxIndex = getMaxIndex();
    if (currentIndex > maxIndex) {
      currentIndex = maxIndex;
    }
    
    updateSliderPosition(false);
  };
  
  // 슬라이더 위치 업데이트
  const updateSliderPosition = (smooth = true) => {
    const itemsPerView = getItemsPerView();
    const containerWidth = sliderContainer.offsetWidth;
    const gap = 18;
    const workWidth = (containerWidth - (gap * (itemsPerView - 1))) / itemsPerView;
    const translateX = -(currentIndex * (workWidth + gap));
    
    if (smooth) {
      slider.style.transition = 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
    } else {
      slider.style.transition = 'none';
    }
    slider.style.transform = `translateX(${translateX}px)`;
  };
  
  // 초기화
  updateWorkWidth();
  window.addEventListener('resize', () => {
    updateWorkWidth();
  });
  
  // 마우스 위치 감지 및 슬라이드
  let slideDirection = 0; // -1: left, 0: none, 1: right
  let isSliding = false;
  
  // 연속 슬라이드 애니메이션
  const continuousSlide = () => {
    if (slideDirection !== 0) {
      const maxIndex = getMaxIndex();
      
      if (slideDirection === 1 && currentIndex < maxIndex) {
        currentIndex = Math.min(maxIndex, currentIndex + 0.015); // 속도 감소: 0.03 -> 0.015
        updateSliderPosition(false);
        animationFrameId = requestAnimationFrame(continuousSlide);
      } else if (slideDirection === -1 && currentIndex > 0) {
        currentIndex = Math.max(0, currentIndex - 0.015); // 속도 감소: 0.03 -> 0.015
        updateSliderPosition(false);
        animationFrameId = requestAnimationFrame(continuousSlide);
      } else {
        slideDirection = 0;
        isSliding = false;
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = null;
        }
      }
    } else {
      isSliding = false;
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    }
  };
  
  sliderContainer.addEventListener('mousemove', (e) => {
    const rect = sliderContainer.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const containerWidth = rect.width;
    const rightThreshold = containerWidth - 150; // 오른쪽 150px 영역
    const leftThreshold = 150; // 왼쪽 150px 영역
    const maxIndex = getMaxIndex();
    
    // 마우스가 오른쪽 끝 영역에 있을 때
    if (mouseX > rightThreshold && currentIndex < maxIndex) {
      slideDirection = 1;
      if (!isSliding) {
        isSliding = true;
        animationFrameId = requestAnimationFrame(continuousSlide);
      }
    }
    // 마우스가 왼쪽 끝 영역에 있을 때
    else if (mouseX < leftThreshold && currentIndex > 0) {
      slideDirection = -1;
      if (!isSliding) {
        isSliding = true;
        animationFrameId = requestAnimationFrame(continuousSlide);
      }
    }
    // 중앙 영역
    else {
      slideDirection = 0;
      if (isSliding) {
        isSliding = false;
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = null;
        }
      }
    }
  });
  
  // 마우스가 컨테이너를 벗어나면 즉시 멈춤
  sliderContainer.addEventListener('mouseleave', () => {
    // 슬라이더 즉시 중단
    slideDirection = 0;
    isSliding = false;
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
    // 현재 위치로 정렬
    currentIndex = Math.round(currentIndex);
    updateSliderPosition(true);
  });
});

// 이미지 배경 제거 및 블렌딩 개선
document.addEventListener('DOMContentLoaded', () => {
  const portraitImg = document.querySelector('.hero-blob img');
  if (!portraitImg) return;
  
  // 이미지 로드 후 처리
  portraitImg.addEventListener('load', () => {
    // 투명 배경 이미지가 있는지 확인하고 적용
    const transparentSrc = portraitImg.src.replace('portrait.png', 'portrait_transparent.png');
    const testImg = new Image();
    testImg.onload = () => {
      portraitImg.src = transparentSrc;
      portraitImg.style.opacity = '0';
      setTimeout(() => {
        portraitImg.style.transition = 'opacity 0.5s ease-in-out';
        portraitImg.style.opacity = '1';
      }, 100);
    };
    testImg.onerror = () => {
      // 투명 배경 이미지가 없으면 CSS 효과만 적용
      console.log('투명 배경 이미지를 찾을 수 없습니다. Python 스크립트를 실행하여 배경을 제거하세요.');
    };
    testImg.src = transparentSrc;
  });
  
  // 이미지가 이미 로드된 경우
  if (portraitImg.complete) {
    portraitImg.dispatchEvent(new Event('load'));
  }
});

// 회원가입 및 로그인 기능
document.addEventListener('DOMContentLoaded', () => {
  const signupModal = document.getElementById('signupModal');
  const openSignupBtn = document.getElementById('openSignupModal');
  const closeSignupBtn = document.querySelector('.modal-close');
  const closeSignupOpenLogin = document.getElementById('closeSignupOpenLogin');
  const signupForm = document.getElementById('signupForm');
  const loginForm = document.querySelector('.login-form');
  
  // 회원가입 모달 열기
  if (openSignupBtn) {
    openSignupBtn.addEventListener('click', (e) => {
      e.preventDefault();
      signupModal.classList.add('show');
    });
  }
  
  // 회원가입 모달 닫기 (X 버튼만)
  if (closeSignupBtn) {
    closeSignupBtn.addEventListener('click', () => {
      signupModal.classList.remove('show');
    });
  }
  
  // 회원가입 폼 제출
  if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const username = document.getElementById('signupUsername').value;
      const email = document.getElementById('signupEmail').value;
      const password = document.getElementById('signupPassword').value;
      const passwordConfirm = document.getElementById('signupPasswordConfirm').value;
      
      // 비밀번호 확인
      if (password !== passwordConfirm) {
        alert('Passwords do not match!');
        return;
      }
      
      // 사용자 정보 저장
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      
      // 이메일 중복 확인
      if (users.find(u => u.email === email)) {
        alert('This email is already registered!');
        return;
      }
      
      // 새 사용자 추가
      users.push({
        username: username,
        email: email,
        password: password
      });
      
      localStorage.setItem('users', JSON.stringify(users));
      
      alert('Account created successfully! You can now sign in.');
      signupModal.classList.remove('show');
      signupForm.reset();
    });
  }
  
  // 로그인 폼 제출
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const email = loginForm.querySelector('input[type="email"]').value;
      const password = loginForm.querySelector('input[type="password"]').value;
      const rememberMe = loginForm.querySelector('input[type="checkbox"]').checked;
      
      // 저장된 사용자 정보 가져오기
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      
      // 로그인 확인
      const user = users.find(u => u.email === email && u.password === password);
      
      if (user) {
        alert(`Welcome back, ${user.username}!`);
        
        // Remember me 체크 시 정보 저장
        if (rememberMe) {
          localStorage.setItem('rememberedEmail', email);
        } else {
          localStorage.removeItem('rememberedEmail');
        }
        
        loginForm.reset();
      } else {
        alert('Invalid email or password!');
      }
    });
  }
  
  // Remember me 기능 - 저장된 이메일 자동 입력
  const rememberedEmail = localStorage.getItem('rememberedEmail');
  if (rememberedEmail && loginForm) {
    const emailInput = loginForm.querySelector('input[type="email"]');
    if (emailInput) {
      emailInput.value = rememberedEmail;
      loginForm.querySelector('input[type="checkbox"]').checked = true;
    }
  }
  
  // 회원가입 모달에서 로그인으로 전환
  if (closeSignupOpenLogin) {
    closeSignupOpenLogin.addEventListener('click', (e) => {
      e.preventDefault();
      signupModal.classList.remove('show');
    });
  }
});


