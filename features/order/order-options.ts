// 주문 화면에서 공통으로 쓸 옵션과 주소 만드는 법과 합계 계산을 모아 둔 파일
// 서버에서 받아 온 메뉴를 이 모양으로 넘겨서 화면마다 같은 값으로 계산한다
// 영양 다섯 가지를 담는 모양  맛과 토핑과 합계가 모두 이 모양을 같이 쓴다
// sugar랑 protein이랑 saturatedFat은 g  calories는 kcal  sodium은 mg 단위
type Nutrition = {
  calories: number;
  sugar: number;
  protein: number;
  saturatedFat: number;
  sodium: number;
};

// 사이즈 카드 하나의 모양
// kind는 콘·컵인지 핸드팩인지  flavorCount는 고를 수 있는 맛 칸 수  weightG는 사이즈 전체 중량
export type SizeOption = {
  id: number;
  name: string;
  kind: "cup-cone" | "hand-pack";
  flavorCount: number;
  weightG: number;
  price: number;
};

// 용기 하나의 모양  extraPrice는 사이즈 가격에 더해지는 추가금
export type ContainerOption = {
  id: number;
  name: string;
  extraPrice: number;
};

// 서버에서 읽은 맛을 맛 카드에 넘길 때도 이 모양으로 사용한다
export type FlavorOption = {
  id: number;
  name: string;
  nutrition: Nutrition;
};

// 맛 카드에 쓸 이미지 주소와 ⓘ 팝업에 쓸 원물과 알레르기 목록을 더한다
export type FlavorDetails = FlavorOption & {
  imageUrl: string | null;
  nameEn: string | null;
  category: string | null;
  isSoldOut: boolean;
  ingredients: string[];
  allergens: string[];
};

// 토핑 하나의 모양  영양값은 토핑 한 개 분량 기준
export type ToppingOption = {
  id: number;
  name: string;
  price: number;
  nutrition: Nutrition;
};

// ① 사이즈·용기 화면에서 받는 목록 두 개
export type SizeAndContainerOptions = {
  sizes: SizeOption[];
  containers: ContainerOption[];
};

// ② 맛 화면에서 받는 목록  사이즈와 용기 목록에 맛 목록을 더한다
export type OrderMenu = SizeAndContainerOptions & {
  flavors: FlavorDetails[];
};

// ③ 토핑과 장바구니와 주문서에서 받는 목록  메뉴 전체에 토핑 목록까지 더한다
export type OrderCatalog = OrderMenu & {
  toppings: ToppingOption[];
};

// 지금 고른 조합 한 개  주소나 장바구니에서 읽은 ID를 실제 메뉴로 바꾼 결과
export type OrderSelection = {
  size: SizeOption;
  container: ContainerOption | null;
  flavors: FlavorOption[];
};

// 맛 고르기와 장바구니에서 같은 당류 목표를 보여 주려고 50g을 같이 쓴다
// 저당만 보기는 DB 배지 기준으로 맛 하나를 거르니까 게이지 목표와 따로 둔다
export const SUGAR_GAUGE_LIMIT_G = 50;

// 영양 정보를 화면에 그릴 때 순서와 이름과 단위를 정해 둔 목록
// key는 Nutrition 안의 이름  digits는 소수점 몇 자리까지 보여 줄지
// 팝업과 내 주문 칸과 장바구니가 모두 이 순서를 따라서 그린다
export const nutritionRows: {
  key: keyof Nutrition;
  label: string;
  unit: string;
  digits: number;
}[] = [
  { key: "calories", label: "칼로리", unit: "kcal", digits: 0 },
  { key: "sugar", label: "당류", unit: "g", digits: 1 },
  { key: "protein", label: "단백질", unit: "g", digits: 1 },
  { key: "saturatedFat", label: "포화지방", unit: "g", digits: 1 },
  { key: "sodium", label: "나트륨", unit: "mg", digits: 0 },
];

// 토핑 화면에서는 한 개의 합계를 쓰고 cart-summary.ts에서는 여기에 수량을 곱한다
// 반올림은 화면에 금액과 영양을 보여 줄 때 한다
export function calculateOrderTotals(
  { size, container, flavors }: OrderSelection,
  toppings: ToppingOption[],
) {
  // 가격은 사이즈 가격에서 시작하고 용기를 골랐으면 추가금을 더한다
  // 핸드팩처럼 용기가 없으면 0을 더한다
  let price = size.price + (container?.extraPrice ?? 0);
  // 영양 합계는 전부 0에서 시작해서 맛과 토핑을 하나씩 더한다
  const nutrition: Nutrition = {
    calories: 0,
    sugar: 0,
    protein: 0,
    saturatedFat: 0,
    sodium: 0,
  };

  // 115g 기준 영양값을 지금 고른 사이즈에서 맛 한 칸이 차지하는 중량으로 바꾼다
  const flavorRatio = size.weightG / size.flavorCount / 115;

  // 예를 들어 파인트 336g에 맛 3칸이면 한 칸은 112g이라 115g 값에 112 나누기 115를 곱한다
  // 같은 맛을 두 번 골랐으면 두 번 더해진다
  for (const flavor of flavors) {
    for (const { key } of nutritionRows) {
      nutrition[key] += flavor.nutrition[key] * flavorRatio;
    }
  }

  // 토핑은 한 개 분량 값이라 가격이랑 영양을 그대로 더한다
  for (const topping of toppings) {
    price += topping.price;

    for (const { key } of nutritionRows) {
      nutrition[key] += topping.nutrition[key];
    }
  }

  return { price, nutrition };
}

// 주소에서 읽은 값의 모양  같은 이름이 여러 번 나오면 배열로 들어온다
export type OrderSearchParams = {
  sizeId?: string | string[];
  containerId?: string | string[];
  flavorId?: string | string[];
  toppingId?: string | string[];
  editKey?: string | string[];
};

// 다음 단계로 넘어갈 때도 이전 단계로 돌아갈 때도 같은 형식으로 주소를 만든다
export function makeOrderQuery(
  sizeId: number,
  containerId: number | null,
  flavorIds: number[],
  draft?: Pick<OrderSearchParams, "toppingId" | "editKey">,
): string {
  // sizeId는 항상 넣는다
  const query = new URLSearchParams({ sizeId: String(sizeId) });

  // 용기는 콘·컵일 때만 넣는다  핸드팩이면 주소에서 빠진다
  if (containerId !== null) {
    query.set("containerId", String(containerId));
  }

  // 같은 맛을 두 번 골랐으면 주소에도 해당 ID를 두 번 넣는다
  for (const flavorId of flavorIds) {
    query.append("flavorId", String(flavorId));
  }

  // 남은 단계에서도 고른 토핑과 바꿀 장바구니 항목을 찾을 수 있게 넘긴다
  if (typeof draft?.editKey === "string") {
    query.set("editKey", draft.editKey);
  }
  for (const toppingId of [draft?.toppingId ?? []].flat()) {
    query.append("toppingId", toppingId);
  }

  // sizeId=1&containerId=2&flavorId=3 같은 문자열로 돌려준다
  return query.toString();
}

// 맛·토핑으로 넘어갈 때 받은 주소와 장바구니에 담아 둔 ID를 같은 규칙으로 읽는다
// 맛 칸을 꼭 다 채워야 하는지는 값을 받는 화면에서 확인한다
export function readOrderSelection(
  { sizeId, containerId, flavorId }: OrderSearchParams,
  { sizes, containers, flavors: flavorOptions }: OrderMenu,
): OrderSelection | null {
  // 주소의 값은 문자열이라 메뉴 ID도 String으로 바꿔서 비교한다
  const size = sizes.find((option) => String(option.id) === sizeId);
  const container =
    containers.find((option) => String(option.id) === containerId) ?? null;

  // 콘·컵은 용기를 골라야 하고 핸드팩은 용기 ID가 비어 있어야 한다
  if (
    !size ||
    (size.kind === "cup-cone" && !container) ||
    (size.kind === "hand-pack" && containerId !== undefined)
  ) {
    return null;
  }

  // flavorId가 하나면 문자열로 오고 여러 개면 배열로 와서 항상 배열로 맞춘다
  const requestedIds =
    typeof flavorId === "string" ? [flavorId] : (flavorId ?? []);

  // 맛 칸 수보다 많은 맛이 들어 있으면 잘못된 주소라서 null을 돌려준다
  if (requestedIds.length > size.flavorCount) {
    return null;
  }

  const flavors: FlavorOption[] = [];

  // 주소에 적힌 순서대로 서버 메뉴에서 맛을 찾아 온다
  // 같은 ID가 두 번이면 그 맛을 두 칸에 넣는다
  for (const id of requestedIds) {
    const flavor = flavorOptions.find((option) => String(option.id) === id);

    // 주소로 넣었거나 장바구니에 남아 있어도 품절 맛은 주문 조합에서 막는다
    if (!flavor || flavor.isSoldOut) {
      return null;
    }

    flavors.push(flavor);
  }

  return { size, container, flavors };
}
