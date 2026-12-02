import type { Hardware } from '@yogurt/picker'
import { t } from '../shared/i18n'

/**
 * Everything runs on this computer: there is no cloud to fall back on. When no notes model runs well enough here,
 * setup stops with these words instead of downloading anything. A Mac keeps its words and its rule (the picker's).
 * Windows and Linux without graphics the engines can use run whisper on the processor: two voices, live, need at least
 * 4 cores (whisper's 4 threads; with fewer cores than threads it slowed 5 to 200 times). Fewer, and Yogurt says so
 * before downloading anything. That is only a quick first look: the speed check (setup.ts) then times the speech models.
 */
export const MIN_CPU_CORES = 4
export function tooWeak(hw: Hardware, hasPick: boolean): string | null {
  if (hasPick) {
    if (hw.os !== 'darwin' && hw.gpu.kind === 'none' && hw.cores !== undefined && hw.cores < MIN_CPU_CORES)
      return t("Yogurt runs entirely on your computer, and this one can't keep up with a meeting as it happens. It needs a processor with at least 4 cores, or graphics it can use.")
    return null
  }
  return hw.os === 'darwin'
    ? t('Yogurt needs a Mac with at least 8 GB of memory.')
    : t("Yogurt runs entirely on your computer, and this one isn't strong enough. It needs at least 8 GB of memory.")
}

/**
 * Windows and Linux: the speed check could not get any speech model to time (every download came out damaged). A
 * computer that is only slow never sees this: it transcribes meetings after they end (setup.ts). Nothing goes to a cloud.
 */
export function tooSlow(os: string): string {
  return os === 'win32'
    ? t("Yogurt runs entirely on your computer, and this one can't write down a meeting as fast as people talk. Updating your graphics driver may help. Otherwise it needs a faster processor, or graphics it can use.")
    : t("Yogurt runs entirely on your computer, and this one can't write down a meeting as fast as people talk. Installing the driver for your graphics card may help. Otherwise it needs a faster processor, or graphics it can use.")
}

/**
 * Bé Mõ: Windows and Linux with no graphics the engines can use (no Vulkan driver). The only speech model left there is
 * whisper small, measured on a real Vietnamese meeting as unusable (21 right of 87 company names and words against 68
 * for turbo), so setup stops here rather than give a transcript that looks right and isn't. Plain Vietnamese, not t():
 * Bé Mõ speaks Vietnamese and English only and the 32-language table is Yogurt's.
 */
export function noGpu(os: string): string {
  const fix = os === 'win32' ? 'Cập nhật driver card đồ hoạ (cần hỗ trợ Vulkan)' : 'Cài driver Vulkan cho card đồ hoạ'
  return `Bé Mõ cần GPU hoặc card đồ hoạ tích hợp có hỗ trợ Vulkan để nhận dạng tiếng Việt đủ chính xác. Máy này không có, và model còn lại (small) cho transcript sai nhiều nên Bé Mõ không dùng. ${fix}, rồi mở lại Bé Mõ.`
}

/** The message when this computer has no usable graphics (Windows and Linux only; a Mac always has Metal), else null */
export function needsGpu(hw: Hardware): string | null {
  return hw.os !== 'darwin' && hw.gpu.kind === 'none' ? noGpu(hw.os) : null
}
