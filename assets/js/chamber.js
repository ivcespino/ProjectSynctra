$(document).ready(function() {
    
    // ===============================================
    // 0. CONFIGURATION & STATE
    // ===============================================
    const PROJECT_ID = "SYNCTRA"; 
    const FINAL_CODE = "739";     
    let timeLeft = 100;
    let timerRunning = false;
    let timerInt = null;

    let serverTries = 0;
    const MAX_SERVER_TRIES = 3;
    let serverCooldown = false;

    let bioTries = 0; 
    const MAX_BIO_TRIES = 3;
    let bioCooldown = false;

    let accessTries = 0;
    const MAX_ACCESS_TRIES = 3;
    let accessCooldown = false;
    
    let data = JSON.parse(localStorage.getItem('synctra_data'));
    if(!data) { window.location.href = "index.html"; }

    // ===============================================
    // 01. THE INTRO SEQUENCE
    // ===============================================
    
    const introLines = [
        "System Check: Nominal.",
        "Yielding Control to Server.",
        "Neural Link Established.",
        "Cognitive Baseline: Active.",
        "Testing Parameters Set.",
        "Requirements Met.",
        "Approved." 
    ];

    $('#btn-begin').click(function() {
        $(this).fadeOut();
        $('#sub-text').fadeOut();
        
        let audio = document.getElementById('hum-audio');
        if(audio) { audio.volume = 0.3; audio.play().catch(()=>{}); }

        let lineIndex = 0;
        let introInterval = setInterval(function() {
            
            if (lineIndex < introLines.length) {
                let txt = introLines[lineIndex];
                let firstChar = txt.charAt(0);
                let rest = txt.slice(1);
                
                $('#intro-text').html(`<span class="highlight-char">${firstChar}</span>${rest}`);
                lineIndex++;
            } else {
                clearInterval(introInterval);
                
                setTimeout(() => {
                    $('#intro-text').html("<span style='color:red; font-size:4rem; font-weight:bold;'>GET OUT.</span>");
                }, 1000);

                setTimeout(() => {
                    $('#intro-overlay').fadeOut(200, function() {
                        startNightmare(); 
                    });
                }, 2000);
            }
        }, 1200);
    });

    // ===============================================
    // 02. WINNER
    // ===============================================

    function triggerVictory() {
        clearInterval(timerInt);
        timerRunning = false;

        // Handle Logs
        if(data && data.name) {
            let winnerList = JSON.parse(localStorage.getItem('synctra_winner_log') || "[]");
            if(!winnerList.includes(data.name)) {
                winnerList.push(data.name);
                localStorage.setItem('synctra_winner_log', JSON.stringify(winnerList));
            }
            
            let deadList = JSON.parse(localStorage.getItem('synctra_dead_log') || "[]");
            if(deadList.includes(data.name)) {
                deadList = deadList.filter(n => n !== data.name);
                localStorage.setItem('synctra_dead_log', JSON.stringify(deadList));
            }
        }

        // Transition UI
        $('.chamber-ui').fadeOut(500, function() {
            $('body').removeClass('glitch-mode').addClass('clean-mode').css('background', '#fff');
            $('#intro-overlay').empty().css('background', '#fff').show();
            playOutro();
        });
    }

    function playOutro() {
        const $out = $('<div id="outro-text"></div>').css({
            'color': '#000', 
            'font-size': '2rem', 
            'text-align': 'center', 
            'letter-spacing': '2px',
            'font-family': 'Segoe UI, sans-serif'
        }).appendTo('#intro-overlay');

        // Helper for the Blue First Letter style
        const styleText = (t) => `<span class="highlight-char">${t.charAt(0)}</span>${t.slice(1)}`;

        // 1. Clean Phase: Message 1
        setTimeout(() => $out.html(styleText("CONGRATULATIONS. SYNCTRA HAS LOGGED YOUR SURVIVAL.")), 1000);

        // 2. Clean Phase: Message 2
        setTimeout(() => $out.html(styleText("Good job on completing the first level.")), 4000);

        // 3. The Turn: Black BG + Green Text
        setTimeout(() => {
            $('body').css('background', '#000');
            $('#intro-overlay').css('background', '#000');
            
            $out.text("IT'S ONLY GOING TO GET WORSE").css({
                'color': '#0f0',
                'font-family': 'Courier New, monospace',
                'font-weight': 'bold',
                'text-shadow': '0 0 5px #0f0, 0 0 10px #0f0'
            });

            // 4. Corruption Phase (Delayed so you can read the text first)
            setTimeout(() => {
                const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890!@#$%^&*";
                setInterval(() => {
                    $out.text($out.text().split('').map(c => 
                        Math.random() > 0.5 ? chars[Math.floor(Math.random() * chars.length)] : c
                    ).join(''));
                }, 50);
            }, 2000); // Wait 2 seconds before corrupting

        }, 7000);

        // 5. Redirect
        setTimeout(() => window.location.href = "index.html", 11000);
    }

    // ===============================================
    // 03. THE NIGHTMARE [Glitch Mode]
    // ===============================================

    function startNightmare() {
        $('body').removeClass('clean-mode').addClass('glitch-mode');
        
        $('.chamber-ui').fadeIn(100).css('display', 'grid'); 
        
        $('#header-title').text("FATAL_ERROR: SUBJECT_" + (data.name || "UNKNOWN").toUpperCase());
        $('#timer').css('color', 'red');

        timerRunning = true;
        startProfessor();
        startTimer();
        startPuzzleLogic(); 
    }

    // ===============================================
    // 04. THE TIMER & DEATH LOGIC
    // ===============================================

    function startTimer() {
        timerInt = setInterval(function() {
            if(timerRunning) {
                timeLeft--;
                $('#timer').text(timeLeft);
                
                if(timeLeft < 30) $('#timer').css('text-shadow', '0 0 10px red');

                if(timeLeft <= 0) {
                    triggerDamage();
                    triggerGameOver("SIGNAL_LOST");
                }
            }
        }, 1000);
    }

    function triggerGameOver(reason) {
        clearInterval(timerInt);
        timerRunning = false;
        
        if(data && data.name) {
            let deadList = JSON.parse(localStorage.getItem('synctra_dead_log') || "[]");
            
            if(!deadList.includes(data.name)) {
                deadList.push(data.name);
                localStorage.setItem('synctra_dead_log', JSON.stringify(deadList));
            }
        }

        $('body').empty().css('background', 'black').html(
            `<div style="display:flex; flex-direction:column; justify-content:center; align-items:center; height:100vh; color:red; font-family:Courier New;">
                <h1 style="font-size:3rem;">FATAL ERROR</h1>
                <h2 style="font-size:1.5rem;">CAUSE: ${reason}</h2>
                <p>SUBJECT '${data.name}' TERMINATED.</p>
                <p>REFRESH TO RESTART</p>
            </div>`
        );
        setTimeout(() => window.location.href = "index.html", 4000);
    }

    // ===============================================
    // 05. THE PROFESSOR (Lore Console)
    // ===============================================

    function startProfessor() {
        const profMessages = [
            { text: "Can anyone hear me?", type: "stable" },
            { text: "My name is Professor Arthur. I am trapped in the sector.", type: "stable" },
            { text: "The synctra process... it didn't upload us. It digested us.", type: "stable" },
            
            { text: "They locked the modules. You need high specs to open them.", type: "unstable" },
            { text: "The Null Drivers... the blank slates... they died first.", type: "unstable" },
            { text: "I hid the code in the HTML. They never check the source.", type: "unstable" },
            { text: "Look at the pressure valve. It spins... wait for the 7.", type: "unstable" },
            { text: "Subject 404... he tried to hack the server. It fried his brain.", type: "unstable" },
            
            { text: "The walls are moving. Do you see them?", type: "unstable" },
            { text: "PROJECT ID... SYNCTRA... enter it manually if you have to.", type: "unstable" },
            { text: "My skin feels like static. My eyes are pixels.", type: "critical" },
            { text: "Don't trust the timer. It lies.", type: "critical" },
            
            { text: "GET OUT GET OUT GET OUT", type: "critical" },
            { text: "SYSTEM FAILURE. PURGE IMMINENT.", type: "critical" },
            { text: "I can see the code—", type: "stable" }, // Moment of clarity
            { text: "THEY ARE HERE.", type: "critical" },
            { text: "NULL_REFERENCE_EXCEPTION: SOUL NOT FOUND.", type: "critical" }
        ];

        let msgIndex = 0;
        
        let chatInterval = setInterval(function() {
            if (!timerRunning || msgIndex >= profMessages.length) {
                clearInterval(chatInterval);
                return;
            }

            let msgData = profMessages[msgIndex];
            spawnMessage(msgData);
            msgIndex++;

        }, 3000); 
    }

    function spawnMessage(msgData) {
        let $el = $(`<div class="prof-msg stable"></div>`);
        $('#lore-console').append($el);
        
        typeWriter($el, ">> " + msgData.text, 0, function() {
            setTimeout(function() {
                degradeSignal($el, msgData.text, msgData.type);
            }, 500);
        });

        let d = $('#lore-console');
        d.scrollTop(d.prop("scrollHeight"));
    }

    function typeWriter($element, text, i, callback) {
        if (i < text.length) {
            $element.text(text.substring(0, i + 1) + "█");
            setTimeout(function() {
                typeWriter($element, text, i + 1, callback);
            }, 30);
        } else {
            $element.text(text);
            if(callback) callback();
        }
    }

    function degradeSignal($element, originalText, finalType) {
        let corrupted = ">> " + processGlitchText(originalText);
        
        $element.html(corrupted)
                .removeClass("stable")
                .addClass(finalType); 
    }

    function highlightSynctraOnly(str) {
        const protectedWord = "synctra";
        let parts = str.split(/(SYNCTRA)/i); 
        let finalString = "";
        parts.forEach(part => {
            if (part.toUpperCase() === protectedWord.toUpperCase()) {
                finalString += `<span class="synctra" style="font-size:1.2em;">${part.toUpperCase()}</span>`;
            } else {
                finalString += part;
            }
        });
        return finalString;
    }

    function triggerDamage() {
        $('body').addClass('damage-flash');
        
        $('.chamber-ui').css('transform', 'translate(5px, 5px)');

        setTimeout(() => {
            $('body').removeClass('damage-flash');
            $('.chamber-ui').css('transform', 'translate(0, 0)');
        }, 150);
    }

    function processGlitchText(str) {
        const protectedWord = "synctra";
    
        let parts = str.split(/(SYNCTRA)/i); 
        let finalString = "";

        parts.forEach(part => {
            if (part.toUpperCase() === protectedWord.toUpperCase()) {
                finalString += `<span class="synctra">${part.toUpperCase()}</span>`;
            } else {
                finalString += applyNoise(part);
            }
        });

        return finalString;
    }

    function applyNoise(segment) {
        const glitchChars = "$%#@&!*?";
        let newSegment = "";
        for (let i = 0; i < segment.length; i++) {
            let roll = Math.random();
            if (roll < 0.10) newSegment += glitchChars[Math.floor(Math.random() * glitchChars.length)];
            else if (roll < 0.20) newSegment += segment[i].toUpperCase();
            else if (roll < 0.25) newSegment += segment[i] + segment[i];
            else newSegment += segment[i];
        }
        return newSegment;
    }

    
    // ===============================================
    // 06. PUZZLE INTERACTION
    // ===============================================
    
    function startPuzzleLogic() {
        // MODULE 1: PRESSURE
        let spinInterval = setInterval(() => {
            if ($('#mod-hydraulics').hasClass('solved') || $('#mod-hydraulics').hasClass('locked')) return;
            let v = Math.floor(Math.random() * 900);
            if(Math.random() > 0.9) v = 700; 
            $('#pressure-input').val(v + " PSI"); 
        }, 100);

        $('#btn-manual-1').click(function() {
            let val = $('#pressure-input').val();
            
            if(val.includes("700")) {
                // SUCCESS
                clearInterval(spinInterval); // STOP THE SPINNING
                $('#pressure-input').val("700 PSI [LOCKED]").css('color', '#0f0');
                
                $('#mod-hydraulics').css('border-color', '#0f0').addClass('solved');
                $('#lore-console').append('<div class="prof-msg stable">>> Pressure Stabilized. Variable: 7</div>');
            } else {
                // FAILURE
                alert("STABILIZATION FAILED. TRY AGAIN.");
            }
        });

        // MODULE 2: CONNECTION
        $('.net-link').click(function(e) { 
            e.preventDefault(); 
            if(serverCooldown) return; 
            $('.net-link').css('color', '#555').removeClass('active-link'); 
            $(this).css('color', 'cyan').addClass('active-link'); 
        });

        $('#btn-manual-2').click(function() {
            let $btn = $(this);
            if(serverCooldown) return;

            let selectedLink = $('.active-link');
            if(selectedLink.length === 0) { alert("SELECT A NODE"); return; }
            
            alert("TARGET HREF: " + selectedLink.attr('href'));

            let href = selectedLink.attr('href');
            
            if(href.includes("3")) {
                $('#mod-server').addClass('solved').css('border-color', '#0f0');
                $btn.prop('disabled', true).text("LINK ESTABLISHED");
                $('#lore-console').append('<div class="prof-msg stable">>> Node Accessed. Variable: 3</div>');
            } else {
                serverTries++;
                timeLeft -= 10;
                triggerDamage(); 
                
                if(serverTries >= MAX_SERVER_TRIES) {
                    triggerGameOver("FIREWALL_EXECUTION");
                } else {
                    serverCooldown = true;
                    $btn.prop('disabled', true).addClass('disabled');
                    
                    let cdTime = 10;
                    $btn.text(`LOCKOUT (${cdTime}s)`);

                    let cdInt = setInterval(() => {
                        cdTime--;
                        $btn.text(`LOCKOUT (${cdTime}s)`);
                        if(cdTime <= 0) {
                            clearInterval(cdInt);
                            serverCooldown = false;
                            $btn.prop('disabled', false).removeClass('disabled').text("ATTEMPT CONNECTION");
                        }
                    }, 1000);
                }
            }
        });

        // MODULE 3: SYNTAX
        $('#btn-manual-3').click(function() {
            let $btn = $(this);
            if(bioCooldown) return; 

            alert("SCANNING DOM:\n" + $('#bio-sample').html());

            let inputVal = $('#bio-input').val().trim();
            
            if(inputVal === "9") {
                $('#mod-bio').addClass('solved').css('border-color', '#0f0');
                $btn.prop('disabled', true).text("SYNTAX VERIFIED");
                $('#lore-console').append('<div class="prof-msg stable">>> Syntax Correct.</div>');
            } else {
                bioTries++;
                timeLeft -= 10;
                triggerDamage();
                $('#bio-input').val(""); 

                if(bioTries >= MAX_BIO_TRIES) {
                    triggerGameOver("BIOLOGICAL_REJECTION");
                } else {
                    bioCooldown = true;
                    $btn.prop('disabled', true).addClass('disabled');
                    
                    let cdTime = 10;
                    $btn.text(`ERROR (${cdTime}s)`);

                    let cdInt = setInterval(() => {
                        cdTime--;
                        $btn.text(`ERROR (${cdTime}s)`);
                        if(cdTime <= 0) {
                            clearInterval(cdInt);
                            bioCooldown = false;
                            $btn.prop('disabled', false).removeClass('disabled').text("VERIFY SYNTAX");
                        }
                    }, 1000);
                }
            }
        });

        // STAT CHECKS FOR MODULE ACCESS
        if(data.str >= 7) { $('#mod-hydraulics').removeClass('locked'); }
        if(data.int >= 7) { $('#mod-server').removeClass('locked'); }
        if(data.ste >= 7) { $('#mod-bio').removeClass('locked'); }

        // MANUAL OVERRIDE
        $('#btn-unlock-all').click(function() {
            let $btn = $(this);
            if(accessCooldown) return;

            let attempt = $('#override-pass').val().toUpperCase();
            
            if(attempt === PROJECT_ID) {
                // SUCCESS
                $('.module').removeClass('locked');
                spawnMessage({ text: "ADMIN OVERRIDE ACCEPTED.", type: "stable" });
            } else {
                // FAIL
                accessTries++;
                timeLeft -= 10; 
                triggerDamage();

                if(accessTries >= MAX_ACCESS_TRIES) {
                    $btn.prop('disabled', true).text("TERMINAL LOCKED");
                    $('#override-pass').prop('disabled', true).val("SECURITY LOCKOUT");
                } else {
                    // COOLDOWN (Changed to Interval for Visual Countdown)
                    accessCooldown = true;
                    $btn.prop('disabled', true).addClass('disabled');
                    
                    let cdTime = 10;
                    $btn.text(`WAIT (${cdTime}s)`);

                    let cdInt = setInterval(() => {
                        cdTime--;
                        $btn.text(`WAIT (${cdTime}s)`);
                        
                        if(cdTime <= 0) {
                            clearInterval(cdInt);
                            accessCooldown = false;
                            $btn.prop('disabled', false).removeClass('disabled').text("OVERRIDE");
                        }
                    }, 1000);
                }
            }
        });
        
        // SUBMIT FINAL CODE
        $('#btn-submit').click(function() {
            if($('#final-input').val() === FINAL_CODE) {
                triggerVictory(); 
            } else {
                timeLeft -= 5;
                triggerDamage();
                alert("INVALID CODE. -5 SECONDS.");
            }
        });
    }

});