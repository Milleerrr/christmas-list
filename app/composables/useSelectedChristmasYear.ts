import {
  christmasYearSchema,
  currentChristmasYear
} from '#shared/utils/christmas-year'

export const useSelectedChristmasYear = () => {
  const route = useRoute()

  const currentYear = useState('current-christmas-year', () =>
    currentChristmasYear()
  )

  return computed(() => {
    const parsed = christmasYearSchema.safeParse(route.query.year)
    return parsed.success ? parsed.data : currentYear.value
  })
}
