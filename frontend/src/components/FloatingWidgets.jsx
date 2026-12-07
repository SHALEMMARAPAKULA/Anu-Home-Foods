import React, { useState } from 'react';
import { MessageCircle, X, Sparkles, ShoppingBag, Flame, ArrowRight, RefreshCw, Send } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { PRODUCTS } from '../data/products';

const WHATSAPP_NUMBER = '917816041108';

const FloatingWidgets = () => {
  // Tooltip hover states
  const [quizHover, setQuizHover] = useState(false);
  const [waHover, setWaHover] = useState(false);

  // WhatsApp Popup State
  const [waOpen, setWaOpen] = useState(false);
  const [customMessage, setCustomMessage] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { textKey: 'widgets.waGreeting1', sender: 'bot', time: 'Just now' },
    { textKey: 'widgets.waGreeting2', sender: 'bot', time: 'Just now' }
  ]);

  // Taste Quiz Modal State
  const [quizOpen, setQuizOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [prefType, setPrefType] = useState('veg');
  const [spiceLevel, setSpiceLevel] = useState('spicy');
  const [recommendation, setRecommendation] = useState(null);

  const { addToCart } = useCart();
  const { user } = useAuth();
  const { t, getLocalizedProduct } = useLanguage();

  const buildWhatsappUrl = (extraText = '') => {
    const userMessages = chatMessages
      .filter(m => m.sender === 'user')
      .map(m => (m.textKey ? t(m.textKey) : m.text))
      .filter(Boolean);

    if (extraText && extraText.trim()) {
      userMessages.push(extraText.trim());
    }

    const header = user?.name
      ? `Hi ANU HOME FOODS (Customer: ${user.name}${user.phone ? `, ${user.phone}` : ''}),`
      : 'Hi ANU HOME FOODS,';

    const body = userMessages.length > 0
      ? userMessages.join('\n')
      : 'I want to order homemade pickles!';

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`${header}\n${body}`)}`;
  };

  // WhatsApp quick response handlers
  const handleQuickQuestion = (qTextKey, botReplyKey) => {
    setChatMessages(prev => [
      ...prev,
      { textKey: qTextKey, sender: 'user', time: 'Just now' },
      { textKey: botReplyKey, sender: 'bot', time: 'Just now' }
    ]);
  };

  const handleSendCustomMessage = (e) => {
    e.preventDefault();
    const trimmed = customMessage.trim();
    if (!trimmed) return;

    const url = buildWhatsappUrl(trimmed);
    setChatMessages(prev => [
      ...prev,
      { text: trimmed, sender: 'user', time: 'Just now' },
      { textKey: 'widgets.waForwardNotice', sender: 'bot', time: 'Just now' }
    ]);
    setCustomMessage('');
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Taste Quiz recommendation generator
  const generateRecommendation = () => {
    let result = PRODUCTS.find(p => p.id === 'andhra-mango-pickle');

    if (prefType === 'non-veg') {
      result = PRODUCTS.find(p => p.id === 'boneless-chicken-pickle') || PRODUCTS[3];
    } else if (spiceLevel === 'extra-spicy') {
      result = PRODUCTS.find(p => p.id === 'andhra-red-chilli-pickle') || PRODUCTS[5];
    } else if (spiceLevel === 'mild') {
      result = PRODUCTS.find(p => p.id === 'tangy-lemon-pickle') || PRODUCTS[4];
    } else {
      result = PRODUCTS.find(p => p.id === 'authentic-gongura-pickle') || PRODUCTS[1];
    }

    setRecommendation(result);
    setStep(3);
  };

  return (
    <>
      {/* Floating Circular Action Trigger Buttons Container */}
      <div style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        alignItems: 'flex-end'
      }}>
        {/* Taste Quiz Bot Circular Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Tooltip Title Pill (Reveals on Hover) */}
          {quizHover && (
            <div style={{
              background: 'var(--dark-brown)',
              color: 'var(--mustard-gold)',
              padding: '6px 14px',
              borderRadius: 'var(--border-radius-pill)',
              fontWeight: 800,
              fontSize: '0.85rem',
              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.25)',
              border: '1px solid var(--mustard-gold)',
              whiteSpace: 'nowrap',
              animation: 'fade-slide-left 0.2s ease'
            }}>
              {t('widgets.quizTooltip')}
            </div>
          )}

          <button
            onClick={() => { setQuizOpen(!quizOpen); setWaOpen(false); }}
            onMouseEnter={() => setQuizHover(true)}
            onMouseLeave={() => setQuizHover(false)}
            title={t('widgets.quizTitleAttr')}
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: 'var(--mustard-gold)',
              color: 'var(--dark-brown)',
              border: '2px solid var(--white)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 20px rgba(0, 0, 0, 0.3)',
              cursor: 'pointer',
              transition: 'transform 0.25s ease'
            }}
          >
            <Sparkles size={24} color="var(--chili-red)" />
          </button>
        </div>

        {/* WhatsApp Bot Circular Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Tooltip Title Pill (Reveals on Hover) */}
          {waHover && (
            <div style={{
              background: '#075E54',
              color: '#fff',
              padding: '6px 14px',
              borderRadius: 'var(--border-radius-pill)',
              fontWeight: 700,
              fontSize: '0.85rem',
              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.25)',
              whiteSpace: 'nowrap',
              animation: 'fade-slide-left 0.2s ease'
            }}>
              {t('widgets.waTooltip')}
            </div>
          )}

          <button
            onClick={() => { setWaOpen(!waOpen); setQuizOpen(false); }}
            onMouseEnter={() => setWaHover(true)}
            onMouseLeave={() => setWaHover(false)}
            title={t('widgets.waTitleAttr')}
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: '#25D366',
              color: '#fff',
              border: '2px solid #fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 20px rgba(37, 211, 102, 0.45)',
              cursor: 'pointer',
              position: 'relative'
            }}
          >
            {waOpen ? <X size={26} /> : <MessageCircle size={26} />}
            {!waOpen && (
              <span style={{
                position: 'absolute',
                top: '-2px',
                right: '-2px',
                width: '14px',
                height: '14px',
                borderRadius: '50%',
                backgroundColor: '#00FF66',
                border: '2px solid #fff'
              }} />
            )}
          </button>
        </div>
      </div>

      {/* WHATSAPP CHAT BOT POPUP */}
      {waOpen && (
        <div style={{
          position: 'fixed',
          bottom: '92px',
          right: '24px',
          width: '350px',
          maxWidth: 'calc(100vw - 32px)',
          maxHeight: '500px',
          background: 'var(--white)',
          borderRadius: 'var(--border-radius-lg)',
          border: '2px solid var(--mustard-gold)',
          boxShadow: '0 15px 35px rgba(0, 0, 0, 0.3)',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'popup-slide 0.3s ease'
        }}>
          {/* Header */}
          <div style={{
            background: 'linear-gradient(135deg, #128C7E 0%, #075E54 100%)',
            color: '#fff',
            padding: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#fff', color: '#075E54', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                AHF
              </div>
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>{t('widgets.waHeaderTitle')}</h4>
                <span style={{ fontSize: '0.75rem', color: '#b9f6ca', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#00FF66', display: 'inline-block' }} /> {t('widgets.waOnline')}
                </span>
              </div>
            </div>
            <button onClick={() => setWaOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>

          {/* Messages Body */}
          <div style={{ padding: '16px', background: '#e5ddd5', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {chatMessages.map((msg, index) => (
              <div
                key={index}
                style={{
                  alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                  background: msg.sender === 'user' ? '#dcf8c6' : '#ffffff',
                  color: '#111',
                  padding: '10px 14px',
                  borderRadius: '12px',
                  maxWidth: '85%',
                  fontSize: '0.9rem',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}
              >
                {msg.textKey ? t(msg.textKey) : msg.text}
              </div>
            ))}
          </div>

          {/* Quick Prompts Chips */}
          <div style={{ padding: '10px 14px', background: '#f0f0f0', borderTop: '1px solid #ddd', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '0.75rem', color: '#666', fontWeight: 600 }}>{t('widgets.quickQuestions')}</span>
            <button
              onClick={() => handleQuickQuestion('widgets.q1Text', 'widgets.q1Reply')}
              style={{ textAlign: 'left', background: '#fff', border: '1px solid #ccc', padding: '6px 10px', borderRadius: '15px', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Flame size={14} color="var(--chili-red)" /> {t('widgets.q1Text')}
            </button>
            <button
              onClick={() => handleQuickQuestion('widgets.q2Text', 'widgets.q2Reply')}
              style={{ textAlign: 'left', background: '#fff', border: '1px solid #ccc', padding: '6px 10px', borderRadius: '15px', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <ShoppingBag size={14} color="var(--mustard-gold)" /> {t('widgets.q2Text')}
            </button>
          </div>

          {/* Custom Customer Message Form + Direct WhatsApp Redirect to +91 7816041108 */}
          <form onSubmit={handleSendCustomMessage} style={{ padding: '10px 12px', background: '#fff', borderTop: '1px solid #eee', display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input
              type="text"
              placeholder={t('widgets.waInputPlaceholder')}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: 'var(--border-radius-pill)',
                border: '1px solid #d1d5db',
                fontSize: '0.85rem',
                outline: 'none'
              }}
            />
            <button
              type="submit"
              aria-label={t('widgets.waSendBtn')}
              title={t('widgets.waSendBtn')}
              style={{
                background: '#128C7E',
                color: '#fff',
                border: 'none',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0
              }}
            >
              <Send size={15} />
            </button>
          </form>

          <div style={{ padding: '0 12px 12px 12px', background: '#fff', textAlign: 'center' }}>
            <a
              href={buildWhatsappUrl(customMessage)}
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                background: '#25D366',
                color: '#fff',
                padding: '10px',
                borderRadius: 'var(--border-radius-pill)',
                fontWeight: 700,
                fontSize: '0.9rem'
              }}
            >
              <MessageCircle size={18} /> {t('widgets.chatWhatsapp')}
            </a>
          </div>
        </div>
      )}

      {/* TASTE QUIZ BOT MODAL POPUP */}
      {quizOpen && (
        <div style={{
          position: 'fixed',
          bottom: '92px',
          right: '24px',
          width: '380px',
          maxWidth: 'calc(100vw - 32px)',
          background: 'var(--white)',
          borderRadius: 'var(--border-radius-lg)',
          border: '2px solid var(--chili-red)',
          boxShadow: '0 15px 40px rgba(0, 0, 0, 0.35)',
          zIndex: 9999,
          overflow: 'hidden',
          animation: 'popup-slide 0.3s ease'
        }}>
          {/* Quiz Header */}
          <div style={{
            background: 'var(--chili-red)',
            color: '#fff',
            padding: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={20} color="var(--mustard-gold)" />
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem' }}>{t('widgets.quizHeader')}</h3>
            </div>
            <button onClick={() => setQuizOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>

          {/* Quiz Content Body */}
          <div style={{ padding: '20px' }}>
            {step === 1 && (
              <div>
                <h4 style={{ color: 'var(--dark-brown)', marginBottom: '14px', fontSize: '1rem' }}>
                  {t('widgets.qStep1Title')}
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                  <button
                    type="button"
                    onClick={() => setPrefType('veg')}
                    style={{
                      padding: '12px',
                      borderRadius: 'var(--border-radius-sm)',
                      border: prefType === 'veg' ? '2px solid var(--chili-red)' : '1px solid var(--border-color)',
                      background: prefType === 'veg' ? 'rgba(184, 24, 32, 0.08)' : 'var(--cream)',
                      fontWeight: 700,
                      textAlign: 'left',
                      cursor: 'pointer'
                    }}
                  >
                    {t('widgets.qVegOption')}
                  </button>

                  <button
                    type="button"
                    onClick={() => setPrefType('non-veg')}
                    style={{
                      padding: '12px',
                      borderRadius: 'var(--border-radius-sm)',
                      border: prefType === 'non-veg' ? '2px solid var(--chili-red)' : '1px solid var(--border-color)',
                      background: prefType === 'non-veg' ? 'rgba(184, 24, 32, 0.08)' : 'var(--cream)',
                      fontWeight: 700,
                      textAlign: 'left',
                      cursor: 'pointer'
                    }}
                  >
                    {t('widgets.qNonVegOption')}
                  </button>
                </div>

                <button
                  className="btn-primary-gradient"
                  style={{ width: '100%', padding: '10px', justifyContent: 'center' }}
                  onClick={() => setStep(2)}
                >
                  {t('widgets.nextQuestion')} <ArrowRight size={16} />
                </button>
              </div>
            )}

            {step === 2 && (
              <div>
                <h4 style={{ color: 'var(--dark-brown)', marginBottom: '14px', fontSize: '1rem' }}>
                  {t('widgets.qStep2Title')}
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                  <button
                    type="button"
                    onClick={() => setSpiceLevel('mild')}
                    style={{
                      padding: '10px',
                      borderRadius: 'var(--border-radius-sm)',
                      border: spiceLevel === 'mild' ? '2px solid var(--mustard-gold)' : '1px solid var(--border-color)',
                      background: spiceLevel === 'mild' ? 'var(--cream)' : '#fff',
                      textAlign: 'left',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {t('widgets.spiceMild')}
                  </button>

                  <button
                    type="button"
                    onClick={() => setSpiceLevel('spicy')}
                    style={{
                      padding: '10px',
                      borderRadius: 'var(--border-radius-sm)',
                      border: spiceLevel === 'spicy' ? '2px solid var(--mustard-gold)' : '1px solid var(--border-color)',
                      background: spiceLevel === 'spicy' ? 'var(--cream)' : '#fff',
                      textAlign: 'left',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {t('widgets.spiceMedium')}
                  </button>

                  <button
                    type="button"
                    onClick={() => setSpiceLevel('extra-spicy')}
                    style={{
                      padding: '10px',
                      borderRadius: 'var(--border-radius-sm)',
                      border: spiceLevel === 'extra-spicy' ? '2px solid var(--mustard-gold)' : '1px solid var(--border-color)',
                      background: spiceLevel === 'extra-spicy' ? 'var(--cream)' : '#fff',
                      textAlign: 'left',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {t('widgets.spiceExtra')}
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={() => setStep(1)} style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '6px', background: '#fff', cursor: 'pointer' }}>
                    {t('widgets.backBtn')}
                  </button>
                  <button
                    className="btn-primary-gradient"
                    style={{ flex: 1, padding: '10px', justifyContent: 'center' }}
                    onClick={generateRecommendation}
                  >
                    {t('widgets.findMatchBtn')}
                  </button>
                </div>
              </div>
            )}

            {step === 3 && recommendation && (() => {
              const localizedRec = getLocalizedProduct(recommendation);
              return (
                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '0.8rem', background: 'var(--mustard-gold)', color: 'var(--dark-brown)', padding: '3px 12px', borderRadius: '20px', fontWeight: 800 }}>
                    {t('widgets.recommendedBadge')}
                  </span>

                  <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--dark-brown)', margin: '12px 0 6px 0', fontSize: '1.2rem' }}>
                    {localizedRec.name}
                  </h3>

                  <p style={{ fontSize: '0.85rem', color: '#665a4e', marginBottom: '14px' }}>
                    {localizedRec.shortDescription}
                  </p>

                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--chili-red)', marginBottom: '16px' }}>
                    ₹{localizedRec.price} <span style={{ fontSize: '0.85rem', color: '#888' }}>{t('widgets.packLabel')}</span>
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      className="btn-primary-gradient"
                      style={{ flex: 1, padding: '10px', fontSize: '0.88rem', justifyContent: 'center' }}
                      onClick={() => {
                        addToCart(recommendation, '500g', 1);
                        setQuizOpen(false);
                      }}
                    >
                      <ShoppingBag size={15} /> {t('common.addToCart')}
                    </button>

                    <button
                      onClick={() => setStep(1)}
                      style={{ background: 'var(--cream)', border: '1px solid var(--border-color)', padding: '10px', borderRadius: '6px', cursor: 'pointer' }}
                      title={t('widgets.retakeTitle')}
                    >
                      <RefreshCw size={16} />
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Animations */}
      <style>{`
        @keyframes popup-slide {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes fade-slide-left {
          from { transform: translateX(10px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </>
  );
};

export default FloatingWidgets;
