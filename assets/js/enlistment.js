$(document).ready(function() {
    
    // ==========================================
    // 01. CONFIGURATION
    // ==========================================
    
    const CLASSES = {
        null_driver:   { base: {str: 1, int: 1, ste: 1}, points: 9 }, 
        titan_frame:   { base: {str: 6, int: 2, ste: 2}, points: 0 }, 
        nexus_core:    { base: {str: 2, int: 6, ste: 2}, points: 0 }, 
        cipher_shade:  { base: {str: 2, int: 2, ste: 6}, points: 0 }  
    };

    let currentMaxPoints = 0;
    
    let deadList = JSON.parse(localStorage.getItem('synctra_dead_log') || "[]");
    let winnerList = JSON.parse(localStorage.getItem('synctra_winner_log') || "[]");

    const TERMINATED_LORE = ["ARTHUR", "PROFESSOR", "PROFESSOR ARTHUR", "404"];

    const EASTER_EGGS = {
        "SHAE":  "ARE YOU TRULY ME?",
        "SHIORI":  "ARE YOU TRULY ME?",
        "栞":  "ARE YOU TRULY ME?",

        "SAM":  "SENIOR, JUNIOR, OR THE THIRD?",
        "III":  "OH SO YOU'RE AIAIAI?",
        "HAZE":  "WILL ALL YOU'LL BE A HAZE IN THE PAST?",
        "DEATHGUN":  "AND SO THE LEGACY IS REVIVED.",
        "死":  "A PROPHECY OR DEFIANCE, WHAT WILL YOUR NAME STAND FOR?",

        "CARLOS":  "WILL YOU RUN AWAY, CARLOS?",
        "CARLOWWS":  "WILL YOU RUN AWAY, CARLOS?",
        "EUGENE":  "WILL YOU RUN AWAY, CARLOS?",
        "BOREIID":  "WILL YOU RUN AWAY, CARLOS?",

        "JEREMY":  "DO YOU HEAR THE WHISPERS, JEREMY?",
        "CYRRA":  "DO YOU HEAR THE WHISPERS, JEREMY?",
        "ARLECYRRA":  "DO YOU HEAR THE WHISPERS, JEREMY?",

        "STEFFANO":  "WILL YOU SURVIVE, STEFFANO?",
        "STEF":  "WILL YOU SURVIVE, STEFFANO?",
        "STANJAL":  "WILL YOU SURVIVE, STEFFANO?",

        "SEAN":  "THE ERUDITION LOOKS UPON YOU, SEAN.",
        "WHITE":  "THE ERUDITION LOOKS UPON YOU, SEAN.",
        "WHITETHECA":  "THE ERUDITION LOOKS UPON YOU, SEAN.",

        "ALVIN": "THE CLIENT AWAITS, ALVIN.",
        "PARSUA": "THE CLIENT AWAITS, ALVIN.",
        
        "PRINCE":  "WILL YOU CLAIM THE THRONE, PRINCE?",
        "FOOD":  "WILL YOU CLAIM THE THRONE, PRINCE?",
        "FROPIE":  "WILL YOU CLAIM THE THRONE, PRINCE?",

        "RAHJID":  "GOTTEN LOST, RAHJID?",
        "ACQUIESCENTMIND":  "GOTTEN LOST, RAHJID?",

        "CALEB":  "THE SHADOWS SEEK YOU, CALEB.",
        "GEF":  "THE SHADOWS SEEK YOU, CALEB.",
        "JAICON":  "THE SHADOWS SEEK YOU, CALEB.",

        "JERVIE":  "HAS PEACE FOUND YOU YET, JERVIE?",
        "WEB":  "HAS PEACE FOUND YOU YET, JERVIE?",

        "TOD":  "AREN'T YOU ELATED TO DIE, TERRANCE?",
        "SAKAY":  "THE ELATION LAUGHS AT YOU, TERRANCE.",
        "TERRANCE":  "AREN'T YOU ELATED TO DIE, TERRANCE?"
        
    };

    // ==========================================
    // 02. LOGIC & VALIDATION
    // ==========================================

    function checkFormValidity() {
        let rawName = $('#subject-name').val();
        let name = rawName.trim();
        let upperName = name.toUpperCase(); // Case insensitive check
        let remaining = parseInt($('#points-left').text());
        let isValid = true;
        
        $('#error-msg').text(''); 

        if (name.length === 0) {
            isValid = false;
        }

        else if (TERMINATED_LORE.includes(upperName)) {
            isValid = false;
            $('#error-msg').text(`>> CRITICAL: SUBJECT '${name}' TERMINATED IN PREVIOUS CYCLE. CANNOT RE-INITIALIZE.`);
        }

        else if (deadList.includes(name)) {
            isValid = false;
            $('#error-msg').text(`>> CRITICAL: SUBJECT '${name}' IS LISTED AS DECEASED. CHOOSE NEW ID.`);
        }

        else if (winnerList.includes(name)) {
            isValid = false;
            $('#error-msg').text(`>> NOTICE: SUBJECT '${name}' HAS PROCEEDED TO STAGE 2.`);
        }

        else {
            for (let key in EASTER_EGGS) {
                if (upperName.includes(key)) {
                    $('#error-msg').text(`>> WARNING: ${EASTER_EGGS[key]}`).css('color', 'red');
                    
                    if (!$('#subject-name').data('flashed')) {
                        triggerScare();
                        $('#subject-name').data('flashed', true);
                    }
                    break;
                }
            }
        }

        if (remaining < 0) {
            isValid = false;
        }

        if (isValid) {
            $('#btn-enlist').removeClass('disabled');
        } else {
            $('#btn-enlist').addClass('disabled');
        }
    }

    function setClassDefaults(role) {
        let config = CLASSES[role];
        let base = config.base;
        currentMaxPoints = config.points;

        $('#class-desc').text('shell_config: ' + role);
        
        $('#str-slider').val(base.str);
        $('#int-slider').val(base.int);
        $('#ste-slider').val(base.ste);

        $('#str-val').text(base.str);
        $('#int-val').text(base.int);
        $('#ste-val').text(base.ste);

        $('#points-left').text(currentMaxPoints).css('color', '#0f0');
        $('#stat-warning').hide();
        
        checkFormValidity();
        
        $('.class-icon').hide();
        $('#icon-' + role).fadeIn(200);
    }

    function checkMath() {
        let role = $('#sync-class').val();
        let config = CLASSES[role];
        let base = config.base;

        let curStr = parseInt($('#str-slider').val());
        let curInt = parseInt($('#int-slider').val());
        let curSte = parseInt($('#ste-slider').val());

        if (curStr < base.str) { $('#str-slider').val(base.str); curStr = base.str; }
        if (curInt < base.int) { $('#int-slider').val(base.int); curInt = base.int; }
        if (curSte < base.ste) { $('#ste-slider').val(base.ste); curSte = base.ste; }

        let totalSpent = (curStr - base.str) + (curInt - base.int) + (curSte - base.ste);
        let remaining = currentMaxPoints - totalSpent;

        $('#str-val').text(curStr);
        $('#int-val').text(curInt);
        $('#ste-val').text(curSte);
        $('#points-left').text(remaining);

        if (remaining < 0) {
            $('#stat-warning').show().text(">> ERROR: MEMORY OVERFLOW");
            $('#points-left').css('color', '#ff3333');
        } else {
            $('#stat-warning').hide();
            $('#points-left').css('color', '#0f0');
        }

        checkFormValidity();
    }

        function triggerScare() {

        $('body').css({
            'transition': 'none',       // Stop the 1s ease
            'background-color': '#800'  // Brighter Red
        });

        $('.terminal-container').css({
            'transform': 'translate(5px, 5px)',
            'transition': 'none'
        });

        setTimeout(() => {
            // Restore smooth fade
            $('body').css({
                'transition': 'background 1s ease', 
                'background-color': '' // Go back to original color
            });
            
            $('.terminal-container').css({
                'transform': 'translate(0, 0)',
                'transition': 'all 0.2s'
            });
        }, 150);
    }

    // ==========================================
    // 03. EVENT LISTENERS
    // ==========================================

    setClassDefaults('null_driver');

    $('#subject-name').on('input', function() {
        if($(this).val().length < 3) {
            $(this).data('flashed', false);
        }
        checkFormValidity();
    });

    $('#sync-class').change(function() {
        setClassDefaults($(this).val());
    });

    $('#str-slider, #int-slider, #ste-slider').on('input', function() {
        checkMath();
    });

    $('#btn-enlist').click(function() {
        let playerData = {
            name: $('#subject-name').val().trim(),
            role: $('#sync-class').val(),
            str: parseInt($('#str-slider').val()),
            int: parseInt($('#int-slider').val()),
            ste: parseInt($('#ste-slider').val())
        };

        localStorage.setItem('synctra_data', JSON.stringify(playerData));
        
        $('body').fadeOut(800, function() {
            window.location.href = "chamber.html";
        });
    });


});


