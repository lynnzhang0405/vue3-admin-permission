export const formatDateTime = (value) => {
  if (!value) return '--'
  const date = new Date(value)
  const pad = (num) => String(num).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

export const formatMoney = (value) => `￥${Number(value || 0).toFixed(2)}`
