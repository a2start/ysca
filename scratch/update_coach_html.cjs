const fs = require('fs');

let html = fs.readFileSync('coach.html', 'utf8');

// Find the section that contains the coaches roster
const startIdx = html.indexOf('<div class="coach-roster-card"');
const endIdx = html.lastIndexOf('class="coach-trial-btn"');
const endContainer = html.indexOf('</div>', html.indexOf('</a>', endIdx)) + 6;
// Find the closing divs of the card row and card
const cardClose = html.indexOf('<div class="roster-cta-banner"', endContainer);

if (startIdx === -1 || cardClose === -1) {
  console.error('Could not find coach roster card bounds in coach.html');
  process.exit(1);
}

// Wrap the cards in an id="coaches-roster-container"
const before = html.substring(0, startIdx);
const innerCards = html.substring(startIdx, cardClose);
const after = html.substring(cardClose);

const replacement = `<div id="coaches-roster-container">
${innerCards}
</div>\r\n\r\n                        `;

let updated = before + replacement + after;

// Add dynamic hydrator script right before </body>
const hydratorScript = `
<script>
(function(){
  // Check if live dynamic coaches are available from /api/coaches
  fetch('/api/coaches')
    .then(function(res){ return res.json(); })
    .then(function(data){
      if(!data || !Array.isArray(data.coaches) || !data.coaches.length) return;
      var container = document.getElementById('coaches-roster-container');
      if(!container) return;
      
      var html = data.coaches.map(function(coach){
        var badgeHtml = coach.badge ? '<span class="coach-badge-pill">' + escapeHtml(coach.badge) + '</span>' : '';
        var tagsHtml = (Array.isArray(coach.tags) ? coach.tags : []).map(function(t){
          return '<span class="coach-pill-tag"><i class="fas fa-check text-warning me-1"></i> ' + escapeHtml(t) + '</span>';
        }).join('');
        
        var profileUrl = coach.slug ? (coach.slug.endsWith('.html') ? coach.slug : coach.slug) : 'coach';
        var trialUrl = 'contact?subject=' + encodeURIComponent('Trial Session with Coach ' + coach.name);
        var imgSrc = coach.image || 'assets/images/kps.jpg';

        return '<div class="coach-roster-card" data-aos="fade-up" data-aos-duration="900">' +
          '<div class="coach-card-row">' +
            '<div class="coach-card-media">' +
              '<div class="coach-card-avatar">' +
                '<img src="' + escapeHtml(imgSrc) + '" alt="' + escapeHtml(coach.name) + '" loading="lazy">' +
              '</div>' +
              badgeHtml +
            '</div>' +
            '<div class="coach-card-content">' +
              '<div class="coach-card-title-row">' +
                '<div>' +
                  '<h3 class="coach-card-name">' +
                    '<a href="' + escapeHtml(profileUrl) + '">' + escapeHtml(coach.name) + '</a>' +
                  '</h3>' +
                  '<div class="coach-card-role">' + escapeHtml(coach.role) + '</div>' +
                '</div>' +
              '</div>' +
              '<p class="coach-card-bio">' + escapeHtml(coach.bio) + '</p>' +
              '<div class="coach-pill-tags">' + tagsHtml + '</div>' +
              '<div class="coach-card-actions">' +
                '<a href="' + escapeHtml(profileUrl) + '" class="coach-view-btn">' +
                  '<i class="fas fa-id-badge"></i> View Full Profile' +
                '</a>' +
                '<a href="' + escapeHtml(trialUrl) + '" class="coach-trial-btn">' +
                  '<i class="far fa-calendar-alt"></i> Book Trial With ' + escapeHtml(coach.name.replace(/^(Mr\.|Coach)\s*/, '')) +
                '</a>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
      }).join('\\n');

      container.innerHTML = html;
    })
    .catch(function(e){ console.warn('Could not sync dynamic coaches:', e); });

  function escapeHtml(str){
    if(!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
})();
</script>
`;

if (!updated.includes('coaches-roster-container')) {
  console.error('Failed to inject coaches-roster-container');
  process.exit(1);
}

if (!updated.includes('/api/coaches')) {
  updated = updated.replace('</body>', hydratorScript + '\r\n</body>');
}

fs.writeFileSync('coach.html', updated, 'utf8');
console.log('Successfully updated coach.html with dynamic container and hydrator script!');
