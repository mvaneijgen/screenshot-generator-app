const storageKey = 'screenshot-generator.screen-sizes'

export function validSize({ width, height }) {
  return [width, height].every(value => Number.isInteger(value) && value >= 1 && value <= 8192)
}

export function customSize(deviceName) {
  return {
    deviceName, width: 1440, height: 900, deviceScaleFactor: 1,
    touch: false, mobile: false, userAgent: '', type: 'desktop',
  }
}

export function loadSizeDefaults(presets) {
  try {
    const saved = JSON.parse(globalThis.localStorage.getItem(storageKey))
    if (saved?.version !== 1 || !Array.isArray(saved.sizes)) return []

    const devices = []
    const names = new Set()
    for (const size of saved.sizes) {
      if (!size || typeof size.deviceName !== 'string' || !validSize(size) || names.has(size.deviceName)) return []
      const { deviceName, width, height } = size
      const preset = presets.find(device => device.deviceName === deviceName)
      if (!preset && !/^Custom [1-9]\d*$/.test(deviceName)) return []
      devices.push({ ...(preset ?? customSize(deviceName)), width, height })
      names.add(deviceName)
    }
    return devices
  } catch {
    return []
  }
}

export function persistSizeDefaults(devices) {
  try {
    if (devices.length) {
      const sizes = devices.map(({ deviceName, width, height }) => ({ deviceName, width, height }))
      globalThis.localStorage.setItem(storageKey, JSON.stringify({ version: 1, sizes }))
    } else {
      globalThis.localStorage.removeItem(storageKey)
    }
  } catch {
    throw new Error('Unable to update saved screen sizes on this device.')
  }
}
