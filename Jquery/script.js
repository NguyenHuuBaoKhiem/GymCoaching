// Smooth scrolling cho tất cả links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// Highlight active menu khi scroll
const sections = document.querySelectorAll('section[id]');
const menuLinks = document.querySelectorAll('.menu a');

window.addEventListener('scroll', () => {
  let current = '';
  
  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.clientHeight;
    if (window.pageYOffset >= sectionTop - 100) {
      current = section.getAttribute('id');
    }
  });

  menuLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) {
      link.classList.add('active');
    }
  });
});

// Animation khi scroll vào view
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

// Áp dụng animation cho cards
document.querySelectorAll('.card, .goal').forEach(card => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(30px)';
  card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  observer.observe(card);
});

// Log button clicks (có thể thêm xử lý form, analytics, etc.)
document.querySelectorAll('.btn').forEach(button => {
  button.addEventListener('click', function(e) {
    console.log('Button clicked:', this.textContent);
  });
});

// Phần cũ giữ nguyên...

// Xử lý Modal Login/Sign Up
const loginBtn = document.getElementById('loginBtn');
const signupBtn = document.getElementById('signupBtn');
const loginModal = document.getElementById('loginModal');
const signupModal = document.getElementById('signupModal');
const closes = document.querySelectorAll('.close');
const switchToSignup = document.getElementById('switchToSignup');
const switchToLogin = document.getElementById('switchToLogin');
const myWorkoutsBtn = document.getElementById('myWorkoutsBtn');
const myWorkoutsSection = document.getElementById('my-workouts');

// Mở modal
loginBtn.onclick = () => { loginModal.style.display = 'block'; }
signupBtn.onclick = () => { signupModal.style.display = 'block'; }

// Đóng modal
closes.forEach(close => {
  close.onclick = () => {
    loginModal.style.display = 'none';
    signupModal.style.display = 'none';
  }
});

// Switch modal
switchToSignup.onclick = () => {
  loginModal.style.display = 'none';
  signupModal.style.display = 'block';
}
switchToLogin.onclick = () => {
  signupModal.style.display = 'none';
  loginModal.style.display = 'block';
}

// Giả lập login thành công (thay bằng API thật sau)
document.querySelector('#loginModal form').onsubmit = (e) => {
  e.preventDefault();
  loginModal.style.display = 'none';
  myWorkoutsBtn.style.display = 'inline'; // Hiển thị My Workouts
  myWorkoutsSection.style.display = 'block'; // Hiển thị phần chọn
  alert('Login successful!'); // Demo
}

// Xử lý chọn giới tính và hiển thị bài tập
const genderRadios = document.querySelectorAll('input[name="gender"]');
const workoutContent = document.getElementById('workout-content');

genderRadios.forEach(radio => {
  radio.onchange = () => {
    workoutContent.style.display = 'block';
    if (radio.value === 'male') {
      workoutContent.innerHTML = `
        <h3>Workouts for Male</h3>
        <p>Focus on strength and muscle building:</p>
        <ul>
          <li>Day 1: Heavy Squats & Deadlifts (from strength-training.html)</li>
          <li>Day 2: Bench Press & Rows</li>
          <li>Day 3: Cardio with HIIT (from cardio-workouts.html)</li>
          <!-- Thêm link hoặc nội dung chi tiết -->
        </ul>
      `;
    } else {
      workoutContent.innerHTML = `
        <h3>Workouts for Female</h3>
        <p>Focus on flexibility and toning:</p>
        <ul>
          <li>Day 1: Yoga Sequences (from yoga-flexibility.html)</li>
          <li>Day 2: Cardio Cycling & Running</li>
          <li>Day 3: Light Strength with Bodyweight</li>
          <!-- Thêm link hoặc nội dung chi tiết -->
        </ul>
      `;
    }
  }
});