import { NativeSelect } from '@xunserver/xui'

export default function NativeSelectBasic() {
  return (
    <div data-testid="example-native-select-basic">
      <NativeSelect aria-label="Side" defaultValue="buy">
        <option value="buy">Buy</option>
        <option value="sell">Sell</option>
      </NativeSelect>
    </div>
  )
}
