/**
 * Módulo para copiar prompts al portapapeles
 * Incluye fallback para contextos file:// donde navigator.clipboard no está disponible
 */

(function() {
  'use strict';
  
  // Inicializar cuando el DOM esté listo
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  
  function init() {
    // Buscar todos los botones de copiar
    const botonesCopiar = document.querySelectorAll('.btn-copiar');
    
    botonesCopiar.forEach(function(boton) {
      boton.addEventListener('click', function(e) {
        e.preventDefault();
        copiarAlPortapapeles(boton);
      });
    });
  }
  
  function copiarAlPortapapeles(boton) {
    // First try to find variant (for labs with multiple variants)
    const variant = boton.closest('.prompt-variant');
    let promptElement;
    
    if (variant) {
      // Copy from the specific variant's content
      promptElement = variant.querySelector('.prompt-content');
    } else {
      // Fall back to single prompt (no variants)
      const tarjeta = boton.closest('.prompt-card');
      if (!tarjeta) {
        console.error('No se encontró la tarjeta de prompt');
        return;
      }
      promptElement = tarjeta.querySelector('.prompt-content');
    }
    
    if (!promptElement) {
      console.error('No se encontró el contenido del prompt');
      return;
    }
    
    // Usar textContent en lugar de innerText porque innerText 
    // devuelve cadena vacía en elementos ocultos (slides no activos)
    const texto = promptElement.textContent.trim();
    
    if (!texto) {
      console.error('El prompt está vacío');
      return;
    }
    
    // Intentar primero con navigator.clipboard (moderno)
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto)
        .then(function() {
          mostrarCopiado(boton);
        })
        .catch(function(err) {
          console.warn('navigator.clipboard falló, usando fallback:', err);
          copiarConFallback(texto, boton);
        });
    } else {
      // Usar fallback directamente si navigator.clipboard no está disponible
      copiarConFallback(texto, boton);
    }
  }
  
  function copiarConFallback(texto, boton) {
    // Crear un textarea temporal
    const textarea = document.createElement('textarea');
    textarea.value = texto;
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '0';
    textarea.style.width = '2em';
    textarea.style.height = '2em';
    textarea.style.padding = '0';
    textarea.style.border = 'none';
    textarea.style.outline = 'none';
    textarea.style.boxShadow = 'none';
    textarea.style.background = 'transparent';
    textarea.style.opacity = '0';
    
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    
    try {
      const exitoso = document.execCommand('copy');
      if (exitoso) {
        mostrarCopiado(boton);
      } else {
        console.error('execCommand("copy") falló');
        mostrarError(boton);
      }
    } catch (err) {
      console.error('Error al copiar con fallback:', err);
      mostrarError(boton);
    } finally {
      document.body.removeChild(textarea);
    }
  }
  
  function mostrarCopiado(boton) {
    const textoOriginal = boton.textContent;
    boton.textContent = 'copiado';
    boton.classList.add('copiado');
    
    setTimeout(function() {
      boton.textContent = textoOriginal;
      boton.classList.remove('copiado');
    }, 1800);
  }
  
  function mostrarError(boton) {
    const textoOriginal = boton.textContent;
    boton.textContent = 'error';
    boton.classList.add('error');
    
    setTimeout(function() {
      boton.textContent = textoOriginal;
      boton.classList.remove('error');
    }, 1800);
  }
})();
