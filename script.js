/**
 * Archivo: script.js
 * Descripción: Contiene la lógica interactiva principal para la aplicación GeoStat AI.
 * Incluye la pregunta matemática del día y la animación del canvas de fondo.
 */

// ==========================================
// SECCIÓN 1: PREGUNTA MATEMÁTICA DEL DÍA
// ==========================================
function checkAnswer(selectedAnswer) {
    // Definimos la respuesta correcta
    // La media de 10, 15, 20 y 25 es: (10 + 15 + 20 + 25) / 4 = 70 / 4 = 17.5
    const correctAnswer = 17.5; 
    
    // Obtenemos los elementos del DOM que vamos a modificar
    const feedbackEl = document.getElementById('feedback-msg');
    const buttons = document.querySelectorAll('.option-btn');
    
    // 1. Limpiamos cualquier estado anterior de los botones
    buttons.forEach(btn => {
        btn.classList.remove('correct', 'incorrect');
        btn.disabled = true; // Deshabilitamos todos los botones tras una elección
    });
    
    feedbackEl.classList.remove('hide', 'success', 'error');
    
    // 2. Buscamos el botón clickeado y el botón correcto
    const clickedBtn = Array.from(buttons).find(btn => parseFloat(btn.innerText) === selectedAnswer);
    const correctBtn = Array.from(buttons).find(btn => parseFloat(btn.innerText) === correctAnswer);
    
    // 3. Evaluamos la respuesta del usuario
    if (selectedAnswer === correctAnswer) {
        // Respuesta Correcta
        if (clickedBtn) clickedBtn.classList.add('correct');
        feedbackEl.innerText = "¡Excelente! Has acertado. La suma es 70 y al dividirla entre 4 el resultado es 17.5.";
        feedbackEl.classList.add('success');
    } else {
        // Respuesta Incorrecta
        if (clickedBtn) clickedBtn.classList.add('incorrect');
        // Resaltamos de todas formas cuál era la opción correcta para enseñar al usuario
        if (correctBtn) correctBtn.classList.add('correct');
        
        feedbackEl.innerText = "Respuesta incorrecta. Recuerda: (10 + 15 + 20 + 25) / 4 = 17.5. ¡Sigue practicando!";
        feedbackEl.classList.add('error');
    }
}

// ==========================================
// SECCIÓN 2: MINI RETOS MATEMÁTICOS
// ==========================================
function toggleReto(id, btnClicked) {
    const respuestaEl = document.getElementById(id);
    
    // Si la respuesta está oculta, la mostramos
    if (respuestaEl.classList.contains('hide')) {
        respuestaEl.classList.remove('hide');
        // Transición suave
        respuestaEl.style.opacity = '0';
        respuestaEl.style.transform = 'translateY(-10px)';
        
        // Forzar un reflow para que la animación CSS se ejecute
        void respuestaEl.offsetWidth; 
        
        respuestaEl.style.transition = 'all 0.4s ease';
        respuestaEl.style.opacity = '1';
        respuestaEl.style.transform = 'translateY(0)';
        
        // Actualizamos texto del botón
        btnClicked.innerText = "Ocultar respuesta";
    // Si ya está visible, la ocultamos
    } else {
        respuestaEl.classList.add('hide');
        btnClicked.innerText = "Ver respuesta";
    }
}

// ==========================================
// SECCIÓN 3: AUTENTICACIÓN Y GESTIÓN DE USUARIOS (SUPABASE)
// ==========================================

// Configuración de Supabase
const SUPABASE_URL = 'https://ajoseeumagdrdeshuuxj.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_1tS2ElO1wXOkeLfMUAxV7Q_YV3b1KU8';
const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

document.addEventListener('DOMContentLoaded', () => {
    // Referencias DOM Autenticación
    const authContainer = document.getElementById('auth-container');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const loginFormDiv = document.getElementById('login-form-div');
    const signupFormDiv = document.getElementById('signup-form-div');
    const showSignupLink = document.getElementById('show-signup');
    const showLoginLink = document.getElementById('show-login');
    const loginFeedback = document.getElementById('login-feedback');
    const signupFeedback = document.getElementById('signup-feedback');

    // Referencias DOM Navbar y Usuario
    const userNav = document.getElementById('user-nav');
    const userEmailDisplay = document.getElementById('user-email-display');
    const logoutBtn = document.getElementById('logout-btn');

    // Referencias DOM Comentarios/Contacto
    const publicForm = document.getElementById('public-form');
    const messagesList = document.getElementById('messages-list');
    const formFeedback = document.getElementById('form-feedback');
    const submitBtn = document.getElementById('submit-btn');
    const formNameInput = document.getElementById('form-name');
    const formEmailInput = document.getElementById('form-email');

    // --- 1. Lógica de Cambio de Formularios ---
    if (showSignupLink) {
        showSignupLink.addEventListener('click', (e) => {
            e.preventDefault();
            loginFormDiv.classList.add('hide');
            signupFormDiv.classList.remove('hide');
        });
    }

    if (showLoginLink) {
        showLoginLink.addEventListener('click', (e) => {
            e.preventDefault();
            signupFormDiv.classList.add('hide');
            loginFormDiv.classList.remove('hide');
        });
    }

    // --- 2. Funciones de Autenticación ---

    // Registro
    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const nombre = document.getElementById('signup-name').value.trim();
            const email = document.getElementById('signup-email').value.trim();
            const password = document.getElementById('signup-password').value;

            if (password.length < 6) {
                showFeedback("La contraseña debe tener al menos 6 caracteres.", "error", signupFeedback);
                return;
            }

            try {
                const { data, error } = await _supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: { full_name: nombre }
                    }
                });

                if (error) throw error;

                if (data.user) {
                    // Guardar en la tabla profiles
                    const { error: profileError } = await _supabase
                        .from('profiles')
                        .insert([
                            { id: data.user.id, nombre, email }
                        ]);

                    if (profileError) console.error("Error guardando perfil:", profileError.message);
                    
                    showFeedback("Registro exitoso. ¡Bienvenido!", "success", signupFeedback);
                    if(signupForm) signupForm.reset();
                }
            } catch (err) {
                showFeedback(err.message, "error", signupFeedback);
            }
        });
    }

    // Inicio de Sesión
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value.trim();
            const password = document.getElementById('login-password').value;

            try {
                const { error } = await _supabase.auth.signInWithPassword({
                    email,
                    password
                });

                if (error) throw error;
                if(loginForm) loginForm.reset();
            } catch (err) {
                showFeedback(err.message, "error", loginFeedback);
            }
        });
    }

    // Cierre de Sesión
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            const { error } = await _supabase.auth.signOut();
            if (error) console.error("Error al salir:", error.message);
        });
    }

    // --- 3. Persistencia de Sesión y Estado de UI ---
    _supabase.auth.onAuthStateChange(async (event, session) => {
        if (session) {
            const user = session.user;
            
            // UI Navbar
            if(userNav) userNav.classList.remove('hide');
            if(userEmailDisplay) userEmailDisplay.innerText = user.email;

            // UI Contacto/Auth
            if(authContainer) authContainer.classList.add('hide');
            if(publicForm) publicForm.classList.remove('hide');

            // Autocompletar form de contacto
            const { data: profile } = await _supabase
                .from('profiles')
                .select('nombre')
                .eq('id', user.id)
                .single();

            if(formNameInput) formNameInput.value = profile ? profile.nombre : (user.user_metadata.full_name || "");
            if(formEmailInput) formEmailInput.value = user.email;

        } else {
            // UI Navbar
            if(userNav) userNav.classList.add('hide');
            
            // UI Contacto/Auth
            if(authContainer) authContainer.classList.remove('hide');
            if(publicForm) publicForm.classList.add('hide');
        }
    });

    // --- 4. Gestión de Comentarios ---
    
    async function loadMessages() {
        try {
            const { data, error } = await _supabase
                .from('usuarios')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            if(messagesList) {
                messagesList.innerHTML = '';
                if (!data || data.length === 0) {
                    messagesList.innerHTML = '<p class="text-muted">No hay comentarios aún. ¡Sé el primero en escribir!</p>';
                    return;
                }

                data.forEach(msg => {
                    const date = new Date(msg.created_at).toLocaleString();
                    const card = document.createElement('div');
                    card.className = 'message-card';
                    card.innerHTML = `
                        <strong>${msg.nombre}</strong>
                        <p>${msg.mensaje}</p>
                        <small class="msg-date">${date}</small>
                    `;
                    messagesList.appendChild(card);
                });
            }
        } catch (err) {
            console.error('Error cargando mensajes:', err.message);
        }
    }

    if (publicForm) {
        publicForm.addEventListener('submit', async (e) => {
            // El formulario tiene action de Formspree, por lo que se enviará allí si no prevenimos el default.
            // Pero queremos guardar en Supabase primero.
            
            const nombre = formNameInput.value.trim();
            const correo = formEmailInput.value.trim();
            const mensaje = document.getElementById('form-message').value.trim();

            if (!nombre || !correo || !mensaje) {
                e.preventDefault();
                showFeedback("Completa todos los campos.", "error", formFeedback);
                return;
            }

            if(submitBtn) submitBtn.disabled = true;

            try {
                const { error } = await _supabase
                    .from('usuarios')
                    .insert([{ nombre, correo, mensaje }]);
                
                if (error) throw error;
                
                showFeedback("¡Mensaje enviado!", "success", formFeedback);
                
                setTimeout(() => {
                    const msgArea = document.getElementById('form-message');
                    if(msgArea) msgArea.value = "";
                    if(submitBtn) submitBtn.disabled = false;
                    loadMessages();
                }, 1000);
            } catch (err) {
                console.error('Error:', err.message);
                if(submitBtn) submitBtn.disabled = false;
            }
        });
    }

    function showFeedback(text, type, targetElement) {
        if(targetElement) {
            targetElement.innerText = text;
            targetElement.classList.remove('hide', 'success', 'error');
            targetElement.classList.add(type);
            setTimeout(() => targetElement.classList.add('hide'), 4000);
        }
    }

    loadMessages();
});

// ==========================================
// SECCIÓN 4: ANIMACIÓN DE FONDO (CANVAS)
// ==========================================
const canvas = document.getElementById('bg-canvas');
if (canvas) {
    const ctx = canvas.getContext('2d');
    
    // Paleta de colores femenina: rosa vibrante, morado fuerte, blanco semi-transparente, lila
    const colors = [
        'rgba(247, 37, 133, 0.4)',  // Rosa vibrante
        'rgba(123, 44, 191, 0.3)',   // Morado oscuro
        'rgba(255, 255, 255, 0.6)',  // Blanco
        'rgba(224, 170, 255, 0.5)'   // Lila claro
    ];
    
    let particles = [];
    // Ajustar número de elementos flotantes basados en el ancho de la ventana
    const numParticles = window.innerWidth > 768 ? 45 : 20; 

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 20 + 5; // Tamaños pequeños a medianos
            
            // Movimiento muy suave (flotando)
            this.speedX = (Math.random() - 0.5) * 0.6; 
            this.speedY = (Math.random() - 0.5) * 0.6; 
            
            this.color = colors[Math.floor(Math.random() * colors.length)];
            
            // Tipos: 0=Círculo(punto dto), 1=Triángulo, 2=Cuadrado(polígono), 3=Conexión(datos), 4=Gráfico barras
            this.type = Math.floor(Math.random() * 5); 
            
            this.angle = Math.random() * Math.PI * 2;
            this.spin = (Math.random() - 0.5) * 0.02; // Rotación lenta
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.angle += this.spin;

            // Reaparecer al otro lado de la pantalla para un bucle continuo suave
            if (this.x < -50) this.x = canvas.width + 50;
            if (this.x > canvas.width + 50) this.x = -50;
            if (this.y < -50) this.y = canvas.height + 50;
            if (this.y > canvas.height + 50) this.y = -50;
        }

        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.angle);
            
            // Efecto de luz / brillo (glow) suave
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;
            ctx.fillStyle = this.color;
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 1.5;
            
            ctx.beginPath();
            
            if (this.type === 0) { 
                // Círculo (Simula un punto de dato estadístico puro o geometría)
                ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
                ctx.fill();
            } else if (this.type === 1) { 
                // Triángulo
                ctx.moveTo(0, -this.size);
                ctx.lineTo(this.size, this.size);
                ctx.lineTo(-this.size, this.size);
                ctx.closePath();
                ctx.stroke();
            } else if (this.type === 2) { 
                // Cuadrado / Polígono
                ctx.rect(-this.size/2, -this.size/2, this.size, this.size);
                ctx.stroke();
            } else if (this.type === 3) { 
                // Red de datos (pequeño gráfico de líneas con 2 puntos)
                ctx.arc(-this.size, -this.size/2, 2, 0, Math.PI * 2);
                ctx.arc(this.size, this.size/2, 2, 0, Math.PI * 2);
                ctx.moveTo(-this.size, -this.size/2);
                ctx.lineTo(this.size, this.size/2);
                ctx.fill();
                ctx.stroke();
            } else if (this.type === 4) { 
                // Gráfico de barras (estadística) pequeño
                const barWidth = this.size / 3;
                // Barra 1
                ctx.fillRect(-this.size + 1, this.size, barWidth - 2, -this.size * 1.5);
                // Barra 2
                ctx.fillRect(-this.size + barWidth + 1, this.size, barWidth - 2, -this.size * 0.8);
                // Barra 3
                ctx.fillRect(-this.size + (barWidth * 2) + 1, this.size, barWidth - 2, -this.size * 2);
            }
            
            ctx.restore();
        }
    }

    // Inicializar array de partículas
    for (let i = 0; i < numParticles; i++) {
        particles.push(new Particle());
    }

    // Función principal del ciclo de animación
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height); // Limpiamos pantalla en cada frame
        
        // Efecto visual: Líneas conectando los elementos de "Estadística y Datos"
        for (let i = 0; i < particles.length; i++) {
            for (let j = i; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                // Si dos puntos están a menos de 120px de distancia, trazar una fina línea matemática
                if (distance < 120) {
                    ctx.beginPath();
                    // La línea se hace transparente gradualmente cuanto más lejos están
                    const opacity = (1 - (distance / 120)) * 0.15;
                    ctx.strokeStyle = `rgba(123, 44, 191, ${opacity})`; 
                    ctx.lineWidth = 1;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }

        // Actualizar y dibujar cada nodo/partícula
        particles.forEach(p => {
            p.update();
            p.draw();
        });

        requestAnimationFrame(animate);
    }

    // Iniciar el renderizado
    animate();
}
