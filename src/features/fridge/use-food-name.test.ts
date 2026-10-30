import { i18n } from '@/lib/i18n'

import { itemName } from './use-food-name'

describe('itemName', () => {
  afterAll(() => i18n.changeLanguage('en'))

  it('shows a known food in the current language whatever language it was saved in', async () => {
    await i18n.changeLanguage('vi')
    const viMilk = i18n.t('foods.milk')
    expect(itemName({ name: 'Milk', food: 'milk' })).toBe(viMilk)
    await i18n.changeLanguage('en')
    expect(itemName({ name: viMilk, food: 'milk' })).toBe('Milk')
  })

  it('keeps a name the user typed themselves', async () => {
    await i18n.changeLanguage('vi')
    expect(itemName({ name: 'Sữa của bé Na', food: 'milk' })).toBe('Sữa của bé Na')
    expect(itemName({ name: 'Bánh mì nhà làm' })).toBe('Bánh mì nhà làm')
  })
})
