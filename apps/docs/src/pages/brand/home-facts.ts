export interface HomeFactsSource {
  coreComponents: number
  officialThemes: readonly string[]
  densities: readonly string[]
  version: string
  releaseStage: string
  packageName: string
  dataGrid: {
    version: string
    stability: string
    beta: boolean
  }
}

export interface HomeFactsView {
  coreComponents: number
  officialThemeCount: number
  officialThemes: readonly string[]
  densityCount: number
  densities: readonly string[]
  dataGridVersion: string
  dataGridStability: string
  dataGridBeta: boolean
  dataGridLabel: string
  coreAndGridLabel: string
  version: string
  releaseStage: string
  packageName: string
}

export function homeFactsView(source: HomeFactsSource): HomeFactsView {
  const dataGridLabel = `${source.dataGrid.version} ${source.dataGrid.stability}`
  const gridSuffix = source.dataGrid.beta ? 'beta' : source.dataGrid.stability
  return {
    coreComponents: source.coreComponents,
    officialThemeCount: source.officialThemes.length,
    officialThemes: [...source.officialThemes],
    densityCount: source.densities.length,
    densities: [...source.densities],
    dataGridVersion: source.dataGrid.version,
    dataGridStability: source.dataGrid.stability,
    dataGridBeta: source.dataGrid.beta,
    dataGridLabel,
    coreAndGridLabel: `${source.coreComponents} Core + DataGrid ${gridSuffix}`,
    version: source.version,
    releaseStage: source.releaseStage,
    packageName: source.packageName,
  }
}
