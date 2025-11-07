document.addEventListener('DOMContentLoaded', function() {
  // Initialize components when the DOM is fully loaded
  
  // 1. Animate stats when they come into view
  const statsSection = document.querySelector('.stats-section');
  const statNumbers = document.querySelectorAll('.stat-number');
  
  // Helper function to check if element is in viewport
  function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
      rect.top <= (window.innerHeight || document.documentElement.clientHeight) &&
      rect.bottom >= 0
    );
  }
  
  // Function to animate counting up
  function animateValue(element, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const currentValue = Math.floor(progress * (end - start) + start);
      
      // Handle numbers with + sign at the end
      if (element.textContent.includes('+')) {
        element.textContent = currentValue + '+';
      } else {
        element.textContent = currentValue;
      }
      
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }
  
  // Add scroll event listener to animate stats
  let statsAnimated = false;
  window.addEventListener('scroll', function() {
    if (!statsAnimated && isInViewport(statsSection)) {
      statsAnimated = true;
      
      statNumbers.forEach(stat => {
        const targetValue = parseInt(stat.textContent.replace(/,|\+/g, ''));
        animateValue(stat, 0, targetValue, 2000);
      });
    }
  });
  
  // 2. Smooth scrolling for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
  
  // 3. Fade in timeline items as they come into view
  const timelineItems = document.querySelectorAll('.timeline-item');
  
  function checkTimelineItems() {
    timelineItems.forEach(item => {
      if (isInViewport(item) && !item.classList.contains('visible')) {
        item.classList.add('visible');
      }
    });
  }
  
  // Add initial hide class to timeline items
  timelineItems.forEach(item => {
    item.style.opacity = '0';
    item.style.transition = 'opacity 0.5s ease-in-out, transform 0.5s ease-in-out';
    item.style.transform = 'translateY(20px)';
  });
  
  // Create timeline visibility checker
  window.addEventListener('scroll', function() {
    timelineItems.forEach(item => {
      if (isInViewport(item)) {
        setTimeout(() => {
          item.style.opacity = '1';
          item.style.transform = 'translateY(0)';
        }, 100);
      }
    });
  });
  
  // Run once on page load for items already in viewport
  checkTimelineItems();
  
  // 4. Team member hover effect
  const teamMembers = document.querySelectorAll('.team-member');
  
  teamMembers.forEach(member => {
    member.addEventListener('mouseenter', function() {
      this.style.transform = 'translateY(-10px)';
      this.style.transition = 'transform 0.3s ease';
    });
    
    member.addEventListener('mouseleave', function() {
      this.style.transform = 'translateY(0)';
    });
  });
  
  // 5. Toggle testimonial expansion
  const testimonials = document.querySelectorAll('.testimonial');
  
  testimonials.forEach(testimonial => {
    const testimonialText = testimonial.querySelector('.testimonial-text');
    
    if (testimonialText.textContent.length > 150) {
      const fullText = testimonialText.textContent;
      const shortText = fullText.substring(0, 150) + '...';
      
      testimonialText.textContent = shortText;
      testimonialText.dataset.fullText = fullText;
      testimonialText.dataset.shortText = shortText;
      testimonialText.dataset.expanded = 'false';
      
      const readMoreLink = document.createElement('a');
      readMoreLink.href = '#';
      readMoreLink.textContent = 'Read more';
      readMoreLink.className = 'read-more-link text-success ms-1';
      testimonialText.parentNode.insertBefore(readMoreLink, testimonialText.nextSibling);
      
      readMoreLink.addEventListener('click', function(e) {
        e.preventDefault();
        
        if (testimonialText.dataset.expanded === 'false') {
          testimonialText.textContent = testimonialText.dataset.fullText;
          testimonialText.dataset.expanded = 'true';
          this.textContent = 'Read less';
        } else {
          testimonialText.textContent = testimonialText.dataset.shortText;
          testimonialText.dataset.expanded = 'false';
          this.textContent = 'Read more';
        }
      });
    }
  });
  
  // 6. Add dynamic copyright year
  const copyrightYear = document.querySelector('.mb-0');
  if (copyrightYear) {
    const currentYear = new Date().getFullYear();
    copyrightYear.textContent = copyrightYear.textContent.replace('2025', currentYear);
  }
});