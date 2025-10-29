 // ========== VARIABLES GLOBALES ==========
        const canvas = document.getElementById('canvas-juego');
        const ctx = canvas.getContext('2d');
        const elementoPuntuacion = document.getElementById('puntuacion');
        const elementoVidas = document.getElementById('vidas');
        const elementoNivel = document.getElementById('nivel');
        const elementoJuegoTerminado = document.getElementById('juego-terminado');
        const elementoPuntuacionFinal = document.getElementById('puntuacion-final');

        let juegoEjecutandose = false;
        let juegoPausado = false;
        let puntuacion = 0;
        let vidas = 3;
        let nivel = 1;
        let asteroides = [];
        let balas = [];
        let particulas = [];

        // Configuracion del jugador
        const jugador = {
            x: canvas.width / 2 - 25,
            y: canvas.height - 80,
            ancho: 50,
            alto: 60,
            velocidad: 8,
            color: '#f0f0f0ff'
        };

        // ========== FUNCIONES DEL JUEGO ==========
        function iniciarJuego() {
            if (!juegoEjecutandose) {
                juegoEjecutandose = true;
                juegoPausado = false;
                puntuacion = 0;
                vidas = 3;
                nivel = 1;
                asteroides = [];
                balas = [];
                particulas = [];
                actualizarInterfaz();
                bucleJuego();
            }
        }

        function pausarJuego() {
            juegoPausado = !juegoPausado;
            if (!juegoPausado && juegoEjecutandose) {
                bucleJuego();
            }
        }

        function reiniciarJuego() {
            elementoJuegoTerminado.style.display = 'none';
            iniciarJuego();
        }

        // ========== FUNCIONES DE DIBUJO ==========
        function dibujarJugador() {
            ctx.fillStyle = jugador.color;
            
            // Cuerpo de la nave
            ctx.beginPath();
            ctx.moveTo(jugador.x + jugador.ancho / 2, jugador.y);
            ctx.lineTo(jugador.x + jugador.ancho, jugador.y + jugador.alto);
            ctx.lineTo(jugador.x, jugador.y + jugador.alto);
            ctx.closePath();
            ctx.fill();
            
            // Alas
            ctx.fillRect(jugador.x - 10, jugador.y + 20, 10, 20);
            ctx.fillRect(jugador.x + jugador.ancho, jugador.y + 20, 10, 20);
            
            // Motor
            ctx.fillStyle = '#ff4444';
            ctx.beginPath();
            ctx.moveTo(jugador.x + 15, jugador.y + jugador.alto);
            ctx.lineTo(jugador.x + jugador.ancho / 2, jugador.y + jugador.alto + 15);
            ctx.lineTo(jugador.x + jugador.ancho - 15, jugador.y + jugador.alto);
            ctx.closePath();
            ctx.fill();
        }

        function dibujarAsteroides() {
            asteroides.forEach(asteroide => {
                ctx.fillStyle = asteroide.color;
                ctx.beginPath();
                ctx.arc(asteroide.x, asteroide.y, asteroide.tamano, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.strokeStyle = '#8B4513';
                ctx.lineWidth = 2;
                ctx.stroke();
            });
        }

        function dibujarBalas() {
            balas.forEach(bala => {
                ctx.fillStyle = '#ffff00';
                ctx.beginPath();
                ctx.arc(bala.x, bala.y, 3, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = 'rgba(255, 255, 0, 0.3)';
                ctx.beginPath();
                ctx.arc(bala.x, bala.y, 6, 0, Math.PI * 2);
                ctx.fill();
            });
        }

        function dibujarParticulas() {
            particulas.forEach((particula, indice) => {
                ctx.fillStyle = particula.color;
                ctx.beginPath();
                ctx.arc(particula.x, particula.y, particula.tamano, 0, Math.PI * 2);
                ctx.fill();
                
                particula.x += particula.vx;
                particula.y += particula.vy;
                particula.tamano -= 0.1;
                
                if (particula.tamano <= 0) {
                    particulas.splice(indice, 1);
                }
            });
        }

        // ========== FUNCIONES DE ACTUALIZACION ==========
        function actualizarJuego() {
            if (juegoPausado) return;

            // Mover balas
            balas.forEach((bala, indice) => {
                bala.y -= bala.velocidad;
                if (bala.y < 0) {
                    balas.splice(indice, 1);
                }
            });

            // Mover y generar asteroides
            asteroides.forEach((asteroide, indice) => {
                asteroide.y += asteroide.velocidad;
                
                // Colision con el suelo
                if (asteroide.y > canvas.height) {
                    asteroides.splice(indice, 1);
                    vidas--;
                    actualizarInterfaz();
                    if (vidas <= 0) {
                        terminarJuego();
                    }
                }
                
                // Colision con balas
                balas.forEach((bala, indiceBala) => {
                    const dx = asteroide.x - bala.x;
                    const dy = asteroide.y - bala.y;
                    const distancia = Math.sqrt(dx * dx + dy * dy);
                    
                    if (distancia < asteroide.tamano + 3) {
                        // Crear particulas de explosion
                        for (let i = 0; i < 8; i++) {
                            particulas.push({
                                x: asteroide.x,
                                y: asteroide.y,
                                tamano: Math.random() * 4 + 2,
                                color: ['#ff4444', '#ff8844', '#ffff44'][Math.floor(Math.random() * 3)],
                                vx: (Math.random() - 0.5) * 8,
                                vy: (Math.random() - 0.5) * 8
                            });
                        }
                        
                        asteroides.splice(indice, 1);
                        balas.splice(indiceBala, 1);
                        puntuacion += 10 * nivel;
                        actualizarInterfaz();
                    }
                });
            });

            // Generar nuevos asteroides
            if (Math.random() < 0.02 + nivel * 0.005) {
                asteroides.push({
                    x: Math.random() * (canvas.width - 40) + 20,
                    y: -20,
                    tamano: Math.random() * 15 + 10,
                    velocidad: Math.random() * 2 + 1 + nivel * 0.2,
                    color: ['#8B4513', '#A0522D', '#CD853F'][Math.floor(Math.random() * 3)]
                });
            }

            // Subir de nivel
            if (puntuacion >= nivel * 100) {
                nivel++;
                actualizarInterfaz();
            }
        }

        // ========== BUCLE PRINCIPAL ==========
        function bucleJuego() {
            if (!juegoEjecutandose || juegoPausado) return;

            ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Dibujar estrellas de fondo
            ctx.fillStyle = 'white';
            for (let i = 0; i < 50; i++) {
                const x = (i * 17) % canvas.width;
                const y = (i * 23) % canvas.height;
                ctx.fillRect(x, y, 1, 1);
            }

            dibujarAsteroides();
            dibujarBalas();
            dibujarParticulas();
            dibujarJugador();
            actualizarJuego();

            requestAnimationFrame(bucleJuego);
        }

        // ========== CONTROL DEL JUGADOR ==========
        const teclas = {};

        window.addEventListener('keydown', (evento) => {
            teclas[evento.key] = true;
            
            if (evento.key === ' ' && juegoEjecutandose && !juegoPausado) {
                // Disparar
                balas.push({
                    x: jugador.x + jugador.ancho / 2,
                    y: jugador.y,
                    velocidad: 10
                });
            }
            
            if (evento.key === 'p' || evento.key === 'P') {
                pausarJuego();
            }
        });

        window.addEventListener('keyup', (evento) => {
            teclas[evento.key] = false;
        });

        function manejarMovimientoJugador() {
            if (teclas['ArrowLeft'] && jugador.x > 0) {
                jugador.x -= jugador.velocidad;
            }
            if (teclas['ArrowRight'] && jugador.x < canvas.width - jugador.ancho) {
                jugador.x += jugador.velocidad;
            }
        }

        setInterval(manejarMovimientoJugador, 16);

        // ========== FUNCIONES UTILITARIAS ==========
        function actualizarInterfaz() {
            elementoPuntuacion.textContent = puntuacion;
            elementoVidas.textContent = vidas;
            elementoNivel.textContent = nivel;
        }

        function terminarJuego() {
            juegoEjecutandose = false;
            elementoPuntuacionFinal.textContent = `Puntuación: ${puntuacion}`;
            elementoJuegoTerminado.style.display = 'block';
            pausarMusica();
        }

        // ========== INICIALIZACIÓN ==========
        actualizarInterfaz();
    