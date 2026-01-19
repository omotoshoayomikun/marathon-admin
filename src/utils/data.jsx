import { FaTv, FaWifi } from "react-icons/fa6";
import { TbAirConditioning, TbMeat } from "react-icons/tb";
import { IoBed } from "react-icons/io5";

export const amenities = [
    {
        id: 1,
        name: 'Big TV',
        iconName: <FaTv size={20} />,
    },
    {
        id: 2,
        name: 'Breakfast Included',
        iconName: <TbMeat size={20} />,
    },
    {
        id: 3,
        name: 'Air Conditioner',
        iconName: <TbAirConditioning size={20} />,
    },
    {
        id: 4,
        name: 'Wifi',
        iconName: <FaWifi size={20} />,
    },
    {
        id: 5,
        name: 'King Bed',
        iconName: <IoBed size={20} />,
    },
]

export const ROOM_TYPES = [
  { value: "room", label: "Room" },
  { value: "dining", label: "Dining" },
  { value: "lounge", label: "Lounge" },
  { value: "conference", label: "Conference" },
  { value: "office", label: "Office" },
  { value: "other", label: "Other" },
];