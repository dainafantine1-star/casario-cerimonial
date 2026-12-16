(() => {
  const panel = document.getElementById('practice-chat');
  if (!panel) return;

  const log = document.getElementById('chat-log');
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');
  const topicSelect = document.getElementById('chat-topic');
  const reset = document.getElementById('chat-reset');

  const scenarios = {
    universidad: {
      label: 'la facultad',
      start: 'Estamos en la facultad. ¿Qué te gustaría estudiar?',
      turns: [
        '¿Por qué elegiste esa carrera? Podés empezar con «La elegí porque…».',
        'Es tu primera clase. El profesor te da una consigna que no entendés. ¿Cómo le pedís que la explique de nuevo?',
        'Un compañero te invita a hacer un trabajo en grupo. ¿Qué le respondés y cómo organizan las tareas?',
        'Ahora tenés que presentar una idea frente a la clase. ¿Cómo empezarías tu presentación?',
        '¿Cómo cerrarías esa presentación y agradecerías a tus compañeros?',
      ],
    },
    ducle: {
      label: 'el DUCLE',
      start: 'Practiquemos para el DUCLE. ¿Por qué querés estudiar en Argentina?',
      turns: [
        'Desarrollá un poco la idea. ¿Qué ejemplo concreto podés dar para explicar tu respuesta?',
        'Imaginá que una persona piensa distinto. ¿Qué diría y cómo le responderías con respeto?',
        'Ahora pensá en un texto académico que hayas leído. ¿Cómo resumirías su idea principal en dos oraciones?',
        '¿Cómo relacionarías ese tema con la vida universitaria? Proponé un ejemplo.',
        'Para cerrar, ¿cómo resumirías tu postura en una oración clara?',
      ],
    },
    siele: {
      label: 'el SIELE',
      start: 'Practiquemos para el SIELE. Contame qué cambio harías para mejorar la vida de los estudiantes en tu ciudad.',
      turns: [
        '¿Por qué sería útil tu propuesta? Explicá el beneficio con un ejemplo.',
        'Ahora imaginá que tenés que dejar un mensaje de voz a un compañero para explicarle esa propuesta. ¿Cómo lo harías?',
        '¿Qué problema podría surgir al aplicar tu idea? Proponé una solución.',
        'Ahora compará tu propuesta con otra opción. ¿Cuál elegirías y por qué?',
        'Terminá con un resumen breve de tu recomendación.',
      ],
    },
    celu: {
      label: 'el CELU',
      start: 'Practiquemos para el CELU. Sos estudiante y necesitás solicitar una reunión con un profesor. ¿Qué le dirías?',
      turns: [
        'El profesor te pregunta de qué querés hablar. Explicale el motivo con dos detalles.',
        'El horario que te propone coincide con una clase. ¿Cómo pedirías otro horario con cortesía?',
        'En la reunión, el profesor te orienta. ¿Cómo confirmarías que entendiste sus indicaciones?',
        'Después contale a un compañero lo que acordaron. ¿Cómo cambiarías el tono de la conversación?',
        'Para cerrar, redactá una despedida breve para ese profesor.',
      ],
    },
  };

  let topic = topicSelect.value;
  let turn = 0;
  let lastPrompt = scenarios[topic].start;

  function normalized(text) {
    return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function addMessage(text, fromUser = false) {
    const bubble = document.createElement('p');
    bubble.className = fromUser ? 'chat-message chat-user' : 'chat-message chat-reply';
    bubble.textContent = text;
    log.append(bubble);
    log.scrollTop = log.scrollHeight;
  }

  function restart(focus = false) {
    topic = topicSelect.value;
    turn = 0;
    lastPrompt = scenarios[topic].start;
    log.replaceChildren();
    input.value = '';
    addMessage('¡Hola! Soy tu compañero de práctica. ' + lastPrompt);
    if (focus) input.focus({ preventScroll: true });
  }

  function reply(rawText) {
    const text = normalized(rawText);
    if (/^(hola|oi|ola|buenas|buen dia|buenos dias|buenas tardes|buenas noches|que tal|como estas|como andas)( (hola|buenas|que tal|como estas|como andas))*$/.test(text)) {
      return '¡Hola! ¿Cómo andás? ' + lastPrompt;
    }
    if (/^(adios|chao|chau|hasta luego|hasta pronto|nos vemos)$/.test(text)) {
      return '¡Hasta luego! Cuando quieras, podés reiniciar la práctica o elegir otro escenario.';
    }
    if (/^(gracias|muchas gracias|mil gracias)( por (tu ayuda|todo))?$/.test(text)) {
      return '¡De nada! Si querés seguir, retomemos la práctica: ' + lastPrompt;
    }
    if (/^(no se|no entiendo|ayuda|podes repetir|que significa|como se dice)\b/.test(text)) {
      const example = topic === 'universidad'
        ? '«Perdón, profe, ¿podés explicar la consigna de nuevo?»'
        : '«Desde mi punto de vista…» y después agregá «porque…» y un ejemplo.';
      return 'Claro. Probá con ' + example + ' Volvé a intentar: ' + lastPrompt;
    }

    const requestedTopic = text.match(/^(?:quiero practicar (?:para )?(?:el )?|voy a rendir (?:el )?)?(ducle|siele|celu)$/)?.[1];
    if (requestedTopic && requestedTopic !== topic) {
      topicSelect.value = requestedTopic;
      topic = requestedTopic;
      turn = 0;
      lastPrompt = scenarios[topic].start;
      return 'Dale, cambiemos de escenario. ' + lastPrompt;
    }
    if (!/[a-z\u00f1]/.test(text) || text.split(' ').length < 2) {
      if (topic === 'universidad' && turn === 0 && /^(medicina|derecho|ingenieria|arquitectura|psicologia|enfermeria|economia|odontologia)$/.test(text)) {
        const scenario = scenarios[topic];
        lastPrompt = scenario.turns[turn++];
        return '¡Qué bueno! Podés responder «Quiero estudiar ' + text + '». ' + lastPrompt;
      }
      return 'Intentá responder con una frase completa en español. ' + lastPrompt;
    }

    const scenario = scenarios[topic];
    if (turn >= scenario.turns.length) {
      lastPrompt = scenario.turns[0];
      turn = 0;
      return '¡Terminaste esta ronda de práctica para ' + scenario.label + '! Si querés seguir, contame otra idea y volvemos a practicar: ' + lastPrompt;
    }

    let opening = ['Sigamos.', 'Ahora probemos otra situación.', 'Dale, vamos con la próxima.', 'Pasemos a otra parte de la práctica.', 'Una última pregunta.'][turn];
    if (topic === 'universidad' && turn === 0 && /\bmedicina\b/.test(text)) {
      opening = 'Perfecto, practiquemos con el contexto de la carrera de Medicina.';
    } else if (/\b(porque|ya que|debido a)\b/.test(text) && turn < 3) {
      opening = 'Incorporaste una razón a tu respuesta.';
    } else if (/\b(por ejemplo|un ejemplo)\b/.test(text) && turn < 3) {
      opening = 'Usaste un ejemplo para desarrollar la idea.';
    }
    lastPrompt = scenario.turns[turn++];
    return opening + ' ' + lastPrompt;
  }

  topicSelect.addEventListener('change', () => restart());
  reset.addEventListener('click', () => restart(true));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message) return;
    addMessage(message, true);
    addMessage(reply(message));
    input.value = '';
    input.focus({ preventScroll: true });
  });
  for (const link of document.querySelectorAll('a[data-topic]')) {
    link.addEventListener('click', () => {
      const selected = link.dataset.topic;
      if (!Object.hasOwn(scenarios, selected) || topicSelect.value === selected) return;
      topicSelect.value = selected;
      restart();
    });
  }
})();
