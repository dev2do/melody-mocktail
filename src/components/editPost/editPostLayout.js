import React from 'react'

const containerStyle = {
  display: 'flex',
  width: '100%',
  gap: '1rem',
}

const leftSectionStyle = {
  flex: '0 0 70%',
}

const rightSectionStyle = {
  flex: '0 0 30%',
}

const EditPostLayout = ({ leftChildren, rightChildren }) => {
  return (
    <div style={containerStyle}>
      <div style={leftSectionStyle}>{leftChildren}</div>
      <div style={rightSectionStyle}>{rightChildren}</div>
    </div>
  )
}

export default EditPostLayout
