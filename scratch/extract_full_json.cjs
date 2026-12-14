const fs = require('fs');

const files = [
  'coach-kapil-pratap-singh.html',
  'coach-rajeev-gupta.html',
  'coach-suryabhan-singh.html',
  'coach-manoj-gupta.html',
  'coach-nayan-bhardwaj.html',
  'coach-lokesh-bharti.html',
  'coach-nikhil-yadav.html'
];

const coachesData = {};

files.forEach(f => {
  const html = fs.readFileSync(f, 'utf8');
  const slug = f.replace('.html', '');
  
  // Name
  const name = (html.match(/<h1[^>]*class="pro-hero-name"[^>]*>([\s\S]*?)<\/h1>/) || html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1]?.replace(/<[^>]+>/g, '').trim();

  // Role
  const role = (html.match(/<div[^>]*class="pro-hero-role"[^>]*>([\s\S]*?)<\/div>/) || [])[1]?.replace(/<[^>]+>/g, '').trim();

  // Badge
  const badge = (html.match(/<div[^>]*class="pro-hero-tag"[^>]*>[\s\S]*?<span>([^<]+)<\/span>/) || [])[1]?.trim();

  // Image
  const img = (html.match(/<div[^>]*class="pro-hero-portrait"[^>]*>[\s\S]*?<img[^>]*src="([^"]+)"/) || [])[1];

  // Bio
  const bio = (html.match(/<div class="bento-bio-text">\s*<p>([\s\S]*?)<\/p>\s*<\/div>/) || [])[1]?.replace(/<[^>]+>/g, '').trim();

  // Philosophy quote
  const quote = (html.match(/<p class="philosophy-quote">([\s\S]*?)<\/p>/) || [])[1]?.replace(/<[^>]+>/g, '').trim();

  // Specializations
  const specs = [];
  const specRegex = /<div class="spec-card-text">\s*([^<]+)\s*<\/div>/g;
  let m;
  while ((m = specRegex.exec(html)) !== null) specs.push(m[1].trim());

  // Certs
  const certs = [];
  const certRegex = /<div class="cert-card-body">\s*<h6>([^<]+)<\/h6>\s*<span>([^<]+)<\/span>/g;
  while ((m = certRegex.exec(html)) !== null) {
    certs.push({ title: m[1].trim(), desc: m[2].trim() });
  }

  // Milestones
  const milestones = [];
  const mileRegex = /<div class="milestone-badge-text">\s*([^<]+)\s*<\/div>/g;
  while ((m = mileRegex.exec(html)) !== null) milestones.push(m[1].trim());

  // Programs
  const programs = [];
  const progRegex = /<div class="program-mentored-card">\s*<div>\s*<h5>([^<]+)<\/h5>\s*<p>([^<]+)<\/p>/g;
  while ((m = progRegex.exec(html)) !== null) {
    programs.push({ title: m[1].trim(), desc: m[2].trim() });
  }

  // Banner
  const banner = (html.match(/<div class="pro-booking-text">\s*<h3>[^<]+<\/h3>\s*<p>\s*([^<]+)\s*<\/p>/) || [])[1]?.trim();

  coachesData[slug] = {
    id: slug,
    slug: slug,
    name: name,
    role: role,
    badge: badge || '',
    image: img || 'assets/images/kps.jpg',
    bio: bio,
    philosophy: quote || '',
    specializations: specs,
    certs: certs,
    milestones: milestones,
    programs: programs,
    booking_banner: banner || ''
  };
});

console.log(JSON.stringify(coachesData, null, 2));
fs.writeFileSync('scratch/all_coaches_complete.json', JSON.stringify(coachesData, null, 2), 'utf8');
