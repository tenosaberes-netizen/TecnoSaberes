/* script.js - accesibilidad, auth demo, recursos y ejercicios */

/* Helpers */
const $ = sel => document.querySelector(sel);
const $$ = sel => document.querySelectorAll(sel);
const body = document.documentElement;

/* Persisted preferences */
function setContrast(on){ if(on) body.setAttribute('data-contrast','high'); else body.removeAttribute('data-contrast'); localStorage.setItem('ts_contrast', on?'1':'0'); }
function toggleContrast(){ setContrast(!body.hasAttribute('data-contrast')); }
function setFontSize(size){ document.documentElement.style.setProperty('--base', size + 'px'); localStorage.setItem('ts_font', size); }
function adjustFont(delta){ const cs = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--base'))||18; let next = Math.min(28, Math.max(14, cs + delta)); setFontSize(next); }

/* restore */
try{
  if(localStorage.getItem('ts_contrast')==='1') setContrast(true);
  const s = parseInt(localStorage.getItem('ts_font'));
  if(s) setFontSize(s);
}catch(e){}

/* TTS */
function speak(text){
  if(!('speechSynthesis' in window)){ alert('Tu navegador no soporta síntesis de voz.'); return; }
  if(window.speechSynthesis.speaking){ window.speechSynthesis.cancel(); return; }
  const u = new SpeechSynthesisUtterance(text); u.lang='es-ES'; u.rate = 1; window.speechSynthesis.speak(u);
}

/* Simple auth (localStorage) */
function getUsers(){ try { return JSON.parse(localStorage.getItem('ts_users')||'[]'); } catch(e){ return []; } }
function setUsers(u){ localStorage.setItem('ts_users', JSON.stringify(u)); }
function saveUser(name,email,password){
  const users = getUsers();
  if(users.some(x=>x.email===email)) return false;
  users.push({name,email,password});
  setUsers(users);
  return true;
}
function loginUser(email,password){
  const u = getUsers().find(x=>x.email===email && x.password===password);
  if(!u) return null;
  sessionStorage.setItem('ts_user', JSON.stringify({name:u.name,email:u.email}));
  return u;
}
function logout(){
  sessionStorage.removeItem('ts_user');
  // redirect to index
  if(window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/')) location.reload();
  else location.href = 'index.html';
}
function currentUser(){ try { return JSON.parse(sessionStorage.getItem('ts_user')||'null'); } catch(e){ return null; } }

/* On pages load: wire controls if present */
document.addEventListener('DOMContentLoaded', ()=>{
  /* accessibility buttons (may exist in header) */
  const cBtn = document.getElementById('toggle-contrast'); if(cBtn) cBtn.addEventListener('click', toggleContrast);
  const inc = document.getElementById('increase-font'); if(inc) inc.addEventListener('click', ()=>adjustFont(2));
  const dec = document.getElementById('decrease-font'); if(dec) dec.addEventListener('click', ()=>adjustFont(-2));
  const ttsBtn = document.getElementById('tts-page'); if(ttsBtn) ttsBtn.addEventListener('click', ()=> speak(document.getElementById('tts-text')?document.getElementById('tts-text').innerText.trim():'Bienvenido a TecnoSaberes.'));

  /* Registration page */
  const regForm = $('#registerForm'); if(regForm){
    regForm.addEventListener('submit', e=>{
      e.preventDefault();
      const name = $('#rname').value.trim(), email = $('#remail').value.trim().toLowerCase(), pw = $('#rpassword').value;
      if(!name||!email||!pw){ alert('Completa todos los campos'); return; }
      if(saveUser(name,email,pw)){ alert('Registro exitoso. Ahora puedes iniciar sesión.'); window.location.href='login.html'; } else alert('Ya existe una cuenta con ese correo.');
    });
  }

  /* Login page */
  const loginForm = $('#loginForm'); if(loginForm){
    loginForm.addEventListener('submit', e=>{
      e.preventDefault();
      const email = $('#lemail').value.trim().toLowerCase(), pw = $('#lpassword').value;
      const ok = loginUser(email,pw);
      if(!ok){ alert('Correo o contraseña incorrectos'); return; }
      alert('Ingreso correcto. Redirigiendo a recursos.');
      location.href = 'recursos.html';
    });
  }

  /* On index page show user status */
  const user = currentUser();
  if(user){
    const uel = document.getElementById('user-status'); if(uel) uel.innerHTML = `Sesión: ${user.name} (<a href="#" id="logout">Cerrar sesión</a>)`;
    const logoutLink = $('#logout'); if(logoutLink) logoutLink.addEventListener('click', e=>{ e.preventDefault(); logout(); });
  }

  /* Recursos page: wire downloads/transcripts */
  if(window.location.pathname.endsWith('recursos.html')){
    // attach captions creation for demo
    const playCaptionsBtn = document.getElementById('playVideoCaptions');
    const demoVideo = document.getElementById('demoVideo');
    const captions = [{start:0,end:4,text:"Inicio: paisaje y flores."},{start:4,end:9,text:"El video muestra flores moviéndose."},{start:9,end:15,text:"Fin del ejemplo."}];
    if(playCaptionsBtn && demoVideo){
      playCaptionsBtn.addEventListener('click', ()=>{
        const vttText = 'WEBVTT\n\n' + captions.map((c,i)=> `${i+1}\n${formatTime(c.start)} --> ${formatTime(c.end)}\n${c.text}\n`).join('\n');
        const blob = new Blob([vttText], {type:'text/vtt'});
        const url = URL.createObjectURL(blob);
        // remove existing track
        const ex = demoVideo.querySelector('track'); if(ex) demoVideo.removeChild(ex);
        const tr = document.createElement('track'); tr.kind='subtitles'; tr.label='Español'; tr.srclang='es'; tr.src = url; tr.default = true;
        demoVideo.appendChild(tr);
        alert('Subtítulos agregados (usa el control CC del reproductor).');
      });
    }
    // transcripts for audio
    const showAudioTrans = document.getElementById('showAudioTranscript'); if(showAudioTrans){
      showAudioTrans.addEventListener('click', ()=>{
        const box = document.getElementById('audiotrans');
        if(box.hasAttribute('hidden')){ box.textContent = "Transcripción: Este audio es un ejemplo de bienvenida."; box.removeAttribute('hidden'); showAudioTrans.textContent='Ocultar transcripción'; box.focus(); }
        else { box.setAttribute('hidden',''); showAudioTrans.textContent='Mostrar transcripción'; }
      });
    }
  }

  /* Ejercicios page: wire interactive exercises */
  if(window.location.pathname.endsWith('ejercicios.html')){
    // Module 1: lectura - MCQ
    const qForm = $('#mcqForm');
    if(qForm){
      qForm.addEventListener('submit', e=>{
        e.preventDefault();
        const ans = document.querySelector('input[name="q1"]:checked');
        if(!ans){ alert('Selecciona una respuesta'); return; }
        if(ans.value==='b') alert('Correcto!'); else alert('Respuesta incorrecta. La correcta es B.');
      });
    }
    // Module 2: matemáticas
    const mathForm = $('#mathForm');
    if(mathForm){
      mathForm.addEventListener('submit', e=>{
        e.preventDefault();
        const a = Number($('#m1').value), b = Number($('#m2').value); const op = $('#mop').value;
        let result; if(op==='sum') result = a+b; if(op==='sub') result=a-b; if(op==='mul') result=a*b; if(op==='div') result = b!==0? (a/b).toFixed(2) : 'no dividir por 0';
        $('#mathResult').textContent = 'Resultado: ' + result;
      });
    }
    // Module 3: escritura fill blanks
    const writeForm = $('#writeForm'); if(writeForm){
      writeForm.addEventListener('submit', e=>{
        e.preventDefault();
        const ans = $('#wf1').value.trim().toLowerCase();
        if(ans==='respeto' || ans==='el respeto') alert('Muy bien!'); else alert('Revisa la respuesta. Sugerencia: "respeto".');
      });
    }
    // Module 4: ciudadanía (true/false)
    const ciuForm = $('#ciuForm'); if(ciuForm){
      ciuForm.addEventListener('submit', e=>{
        e.preventDefault();
        const ans = document.querySelector('input[name="c1"]:checked');
        if(!ans){ alert('Selecciona una opción'); return; }
        if(ans.value==='true') alert('Correcto: la participación es un derecho.'); else alert('Respuesta incorrecta.');
      });
    }
    // Module 5: biología (simple quiz)
    const bioForm = $('#bioForm'); if(bioForm){
      bioForm.addEventListener('submit', e=>{
        e.preventDefault();
        const ans = document.querySelector('input[name="b1"]:checked');
        if(ans && ans.value==='leaf') alert('Correcto: las hojas realizan la fotosíntesis.'); else alert('Incorrecto.');
      });
    }
    // Module 6: artes (color choice)
    const artForm = $('#artForm'); if(artForm){
      artForm.addEventListener('submit', e=>{
        e.preventDefault();
        const color = $('#favcolor').value;
        alert('Has elegido el color: ' + color + '. ¡Bien!');
      });
    }
  }

  /* Contact form store (demo) */
  if($('#contactForm')){
    $('#contactForm').addEventListener('submit', e=>{
      e.preventDefault();
      const name = $('#cname').value.trim(), email = $('#cemail').value.trim(), msg = $('#cmsg').value.trim();
      if(!name || !email || !msg){ $('#contactMsg').textContent = 'Completa todos los campos.'; return; }
      try{
        const arr = JSON.parse(localStorage.getItem('ts_contacts')||'[]'); arr.push({name,email,msg,date:new Date().toISOString()}); localStorage.setItem('ts_contacts', JSON.stringify(arr));
        $('#contactMsg').textContent = 'Gracias, mensaje guardado (demo).'; $('#contactForm').reset();
      }catch(e){ $('#contactMsg').textContent = 'Error al guardar.'; }
    });
  }

});

/* helpers for captions */
function formatTime(sec){
  const s = Math.floor(sec%60).toString().padStart(2,'0');
  const m = Math.floor((sec/60)%60).toString().padStart(2,'0');
  return m + ':' + s + '.000';
}
