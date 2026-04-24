// REPLACE: client/src/components/ai/AIDescriptionButton.jsx

import React, { useState } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function AIDescriptionButton({
  title, category, condition, tags, onGenerated,
}) {
  const [loading, setLoading] = useState(false);

  const canGenerate = title?.trim() && category && condition;

  const handleGenerate = async () => {
    if (!canGenerate) {
      toast.error('Please fill in Title, Category and Condition first');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/ai/generate-description', {
        title, category, condition, tags,
      });
      onGenerated(data.description);
      toast.success('Description generated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI service unavailable. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.wrap}>
      <button
        type="button"
        onClick={handleGenerate}
        disabled={!canGenerate || loading}
        style={{
          ...S.btn,
          ...(canGenerate && !loading ? S.btnActive : S.btnDisabled),
        }}
        title={!canGenerate ? 'Fill in Title, Category and Condition to enable AI generation' : ''}
      >
        {loading ? (
          <>
            <span style={S.spinner} />
            Generating description…
          </>
        ) : (
          <>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
                fill={canGenerate ? '#F5A623' : '#8B8DA0'} />
            </svg>
            Generate with AI
          </>
        )}
      </button>

      {!canGenerate && (
        <p style={S.hint}>
          Fill in Title, Category and Condition above to enable AI generation
        </p>
      )}
    </div>
  );
}

const S = {
  wrap: { display: 'flex', flexDirection: 'column', gap: 5 },
  btn: {
    display: 'inline-flex', alignItems: 'center', gap: 7,
    padding: '8px 14px', borderRadius: 8,
    fontSize: 12, fontWeight: 600, cursor: 'pointer',
    fontFamily: "'DM Sans', sans-serif",
    border: '1.5px solid', transition: 'all .15s',
    whiteSpace: 'nowrap',
  },
  btnActive: {
    background: '#1A1A2E',
    color: '#F5A623',
    borderColor: '#F5A623',
  },
  btnDisabled: {
    background: '#F8F8FC',
    color: '#8B8DA0',
    borderColor: '#E8E8F0',
    cursor: 'not-allowed',
  },
  hint: {
    fontSize: 11,
    color: '#8B8DA0',
    lineHeight: 1.4,
    margin: 0,
  },
  spinner: {
    display: 'inline-block',
    width: 12, height: 12,
    border: '2px solid rgba(245,166,35,0.25)',
    borderTopColor: '#F5A623',
    borderRadius: '50%',
    animation: 'spin .7s linear infinite',
    flexShrink: 0,
  },
};
