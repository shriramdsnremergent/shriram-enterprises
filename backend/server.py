from fastapi import FastAPI, APIRouter, HTTPException, Depends, File, UploadFile, Form
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import urllib.parse

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET', 'shriram-enterprises-secret-key-2025')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()


# ============= MODELS =============

# Header Bar Model
class HeaderBar(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    image_base64: str = ""
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class HeaderBarCreate(BaseModel):
    image_base64: str


# Social Media Model
class SocialMedia(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    facebook_link: str = ""
    instagram_link: str = ""
    whatsapp_link: str = ""
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SocialMediaUpdate(BaseModel):
    facebook_link: str = ""
    instagram_link: str = ""
    whatsapp_link: str = ""


# Material Grid Model (for carousel boxes)
class MaterialGridImage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    grid_number: int  # 1 or 2
    box_number: int  # 0-5 (6 boxes per grid)
    slot_number: int  # 0-2 (3 images per box)
    image_base64: str
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MaterialGridImageCreate(BaseModel):
    grid_number: int
    box_number: int
    slot_number: int
    image_base64: str


# Description Boxes Model (Module 5, 6, 8)
class DescriptionBoxes(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    # Module 5 - Image
    description_image: str = ""
    description_visible: bool = True
    # Module 6 - Text with formatting
    description1_text: str = ""
    description1_visible: bool = True
    description1_font: str = "Arial"
    description1_size: int = 18
    description1_align: str = "center"
    # Module 8 - Text with formatting
    description2_text: str = ""
    description2_visible: bool = True
    description2_font: str = "Arial"
    description2_size: int = 18
    description2_align: str = "center"
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DescriptionBoxesUpdate(BaseModel):
    description_image: str = ""
    description_visible: bool = True
    description1_text: str = ""
    description1_visible: bool = True
    description1_font: str = "Arial"
    description1_size: int = 18
    description1_align: str = "center"
    description2_text: str = ""
    description2_visible: bool = True
    description2_font: str = "Arial"
    description2_size: int = 18
    description2_align: str = "center"


# Testimonial Model (Module 7) - Restored old format
class Testimonial(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_name: str = ""
    review_text: str = ""
    rating: int = 5
    image_base64: str = ""
    order: int = 0
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TestimonialCreate(BaseModel):
    customer_name: str
    review_text: str
    rating: int = 5
    image_base64: str = ""


# Brand Logo Model (Module 9)
class BrandLogo(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    image_base64: str
    name: str = ""
    order: int = 0
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BrandLogoCreate(BaseModel):
    image_base64: str
    name: str = ""


# Customer Enquiry Model (Module 10)
class CustomerEnquiry(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone: str
    address: str = ""
    enquiry_for: str = ""
    email: str = ""
    description: str = ""
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CustomerEnquiryCreate(BaseModel):
    name: str
    phone: str
    address: str = ""
    enquiry_for: str = ""
    email: str = ""
    description: str = ""


# Electrician Registration Model (Module 11)
class ElectricianRegistration(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone: str
    whatsapp: str
    alternate_phone: str = ""
    photo_base64: str
    address: str = ""
    experience: str = ""
    instagram_id: str = ""
    facebook_id: str = ""
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ElectricianRegistrationCreate(BaseModel):
    name: str
    phone: str
    whatsapp: str
    alternate_phone: str = ""
    photo_base64: str
    address: str = ""
    experience: str = ""
    instagram_id: str = ""
    facebook_id: str = ""


# Contact Us Model (Module 12) - Added Google Maps
class ContactUs(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    phone: str = ""
    whatsapp: str = ""
    email: str = ""
    google_maps_link: str = ""
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ContactUsUpdate(BaseModel):
    phone: str = ""
    whatsapp: str = ""
    email: str = ""
    google_maps_link: str = ""


# Footer Box Model (Module 13)
class FooterBox(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    box1_image: str = ""
    box2_image: str = ""
    box3_image: str = ""
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FooterBoxUpdate(BaseModel):
    box1_image: str = ""
    box2_image: str = ""
    box3_image: str = ""


# Settings Model
class Settings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    whatsapp_number: str = ""
    notification_email: str = ""
    google_maps_link: str = ""
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# Module Spacing Model
class ModuleSpacing(BaseModel):
    model_config = ConfigDict(extra="ignore")
    spacing_5_6: int = 64   # Gap between Module 5 and 6 (in pixels)
    spacing_6_7: int = 32   # Gap between Module 6 and 7
    spacing_7_8: int = 32   # Gap between Module 7 and 8
    spacing_8_9: int = 32   # Gap between Module 8 and 9
    spacing_9_10: int = 32  # Gap between Module 9 and 10
    spacing_10_11: int = 32 # Gap between Module 10 and 11
    spacing_11_12: int = 32 # Gap between Module 11 and 12
    spacing_12_13: int = 32 # Gap between Module 12 and 13

class ModuleSpacingUpdate(BaseModel):
    spacing_5_6: int = 64
    spacing_6_7: int = 32
    spacing_7_8: int = 32
    spacing_8_9: int = 32
    spacing_9_10: int = 32
    spacing_10_11: int = 32
    spacing_11_12: int = 32
    spacing_12_13: int = 32


# Admin User Models
class AdminUser(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    password_hash: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AdminLogin(BaseModel):
    username: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# Content Models
class SiteContent(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    logo_base64: Optional[str] = ""
    description_text: str = ""
    description_font_size: int = 16
    description_font_family: str = "Inter"
    text_box_1: Optional[str] = ""
    text_box_2: Optional[str] = ""
    electrician_box_title: str = "For Electricians"
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# Description Box Image Model
class DescriptionBoxImage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    image_base64: str = ""
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DescriptionBoxImageCreate(BaseModel):
    image_base64: str


# Material Grid Models (for scrolling images)
class MaterialGridItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    grid_number: int  # 1 or 2
    box_number: int  # 0-5
    image_slot: int  # 0-2 (3 images per box)
    image_base64: str
    border_color: str = "#22d3ee"
    border_style: str = "solid"
    border_width: int = 2
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MaterialGridCreate(BaseModel):
    grid_number: int
    box_number: int
    image_slot: int
    image_base64: str
    border_color: str = "#22d3ee"
    border_style: str = "solid"
    border_width: int = 2


# Testimonial Models
class Testimonial(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_name: str
    review_text: str
    image_base64: Optional[str] = ""
    rating: int = 5
    order: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TestimonialCreate(BaseModel):
    customer_name: str
    review_text: str
    image_base64: Optional[str] = ""
    rating: int = 5
    order: int = 0


# Customer Enquiry Models
class CustomerEnquiry(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    age: Optional[int] = None
    location: Optional[str] = ""
    description: Optional[str] = ""
    status: str = "new"
    submitted_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class EnquiryCreate(BaseModel):
    name: str
    age: Optional[int] = None
    location: Optional[str] = ""
    description: Optional[str] = ""


# Electrician Registration Models
class ElectricianRegistration(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone_number: str
    photo_base64: str
    age: Optional[int] = None
    experience: Optional[str] = ""
    whatsapp_number: Optional[str] = ""
    alternate_phone: Optional[str] = ""
    residence_address: Optional[str] = ""
    email: Optional[str] = ""
    instagram_id: Optional[str] = ""
    facebook_id: Optional[str] = ""
    status: str = "pending"
    submitted_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    reviewed_at: Optional[datetime] = None
    notes: Optional[str] = ""


# Social Media Links
class SocialMediaLinks(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    platform: str  # instagram, facebook, youtube, whatsapp
    url: str
    enabled: bool = True
    order: int = 0
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SocialMediaCreate(BaseModel):
    platform: str
    url: str
    enabled: bool = True
    order: int = 0


# END Box Models
class EndBox(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    box_number: int  # 1, 2, or 3
    image_base64: str
    text_content: str
    text_size: int = 14
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class EndBoxCreate(BaseModel):
    box_number: int
    image_base64: str
    text_content: str
    text_size: int = 14


# Electrician Content Models
class ElectricianContent(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    latest_news: str = ""
    meeting_updates: str = ""
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ============= HELPER FUNCTIONS =============

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_admin(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        return username
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Could not validate credentials")

def create_whatsapp_link(phone: str, message: str) -> str:
    """Create WhatsApp Web link with pre-filled message"""
    clean_phone = phone.replace("+", "").replace(" ", "").replace("-", "")
    encoded_message = urllib.parse.quote(message)
    return f"https://wa.me/{clean_phone}?text={encoded_message}"


# ============= INITIALIZE DEFAULT DATA =============

async def initialize_default_data():
    # Create default admin
    admin = await db.admin_users.find_one({"username": "admin"})
    if not admin:
        default_admin = AdminUser(username="admin", password_hash=hash_password("admin123"))
        doc = default_admin.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.admin_users.insert_one(doc)
        print("Default admin user created: admin/admin123")
    
    # Create default settings
    settings = await db.settings.find_one({})
    if not settings:
        default_settings = Settings(whatsapp_number="+919876543210", notification_email="info@shriramenterprises.com")
        doc = default_settings.model_dump()
        doc['updated_at'] = doc['updated_at'].isoformat()
        await db.settings.insert_one(doc)
        print("Default settings created")
    
    # Create default content
    content = await db.site_content.find_one({})
    if not content:
        default_content = SiteContent(
            description_text="At Shri Ram Enterprises, we bring the warmth of a neighbourhood store with the trust of a 40-year legacy. From switches and wires to lighting and home essentials, every product is carefully selected to ensure quality and long-lasting performance.",
            text_box_1="",
            text_box_2="Shop from India's most trusted electrical brands at unbeatable prices",
            electrician_box_title="For Electricians"
        )
        doc = default_content.model_dump()
        doc['updated_at'] = doc['updated_at'].isoformat()
        await db.site_content.insert_one(doc)
        print("Default content created")
    
    # Create default electrician content
    elec_content = await db.electrician_content.find_one({})
    if not elec_content:
        default_elec = ElectricianContent(
            latest_news="Check back for latest updates and news",
            meeting_updates="No meetings scheduled currently"
        )
        doc = default_elec.model_dump()
        doc['updated_at'] = doc['updated_at'].isoformat()
        await db.electrician_content.insert_one(doc)
        print("Default electrician content created")


# ============= PUBLIC ROUTES =============

@api_router.get("/")
async def root():
    return {"message": "ShriRam Enterprises API v2"}


# Get Header Bar
@api_router.get("/header-bar")
async def get_header_bar():
    header = await db.header_bar.find_one({}, {"_id": 0})
    if not header:
        return {"image_base64": ""}
    return header


# Get Social Media Links
@api_router.get("/social-media")
async def get_social_media():
    social = await db.social_media_links.find_one({}, {"_id": 0})
    if not social:
        return {"facebook_link": "", "instagram_link": "", "whatsapp_link": ""}
    return social


# Get Material Grid Images
@api_router.get("/material-grids")
async def get_material_grids():
    images = await db.material_grid_images.find({}, {"_id": 0}).to_list(100)
    return images

@api_router.get("/material-grid/{grid_number}")
async def get_material_grid(grid_number: int):
    images = await db.material_grid_images.find({"grid_number": grid_number}, {"_id": 0}).to_list(50)
    return images


# Get Description Boxes (Module 5, 6, 8)
@api_router.get("/description-boxes")
async def get_description_boxes():
    boxes = await db.description_boxes.find_one({}, {"_id": 0})
    if not boxes:
        return {
            "description_image": "", "description_visible": True,
            "description1_text": "", "description1_visible": True,
            "description1_font": "Arial", "description1_size": 18, "description1_align": "center",
            "description2_text": "", "description2_visible": True,
            "description2_font": "Arial", "description2_size": 18, "description2_align": "center"
        }
    return boxes


# Get Testimonials (Module 7)
@api_router.get("/testimonials")
async def get_testimonials():
    testimonials = await db.testimonials.find({}, {"_id": 0}).sort("order", 1).to_list(12)
    return testimonials


# Get Brand Logos (Module 9)
@api_router.get("/brand-logos")
async def get_brand_logos():
    logos = await db.brand_logos.find({}, {"_id": 0}).sort("order", 1).to_list(60)
    return logos


# Submit Customer Enquiry (Module 10)
@api_router.post("/customer-enquiry")
async def submit_customer_enquiry(data: CustomerEnquiryCreate):
    doc = {
        "id": str(uuid.uuid4()),
        "name": data.name,
        "phone": data.phone,
        "address": data.address,
        "enquiry_for": data.enquiry_for,
        "email": data.email,
        "description": data.description,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.customer_enquiries.insert_one(doc)
    return {"success": True, "message": "Enquiry submitted successfully!"}


# Submit Electrician Registration (Module 11)
@api_router.post("/electrician-registration")
async def submit_electrician_registration(data: ElectricianRegistrationCreate):
    # Validate phone number (10 digits)
    if not data.phone.isdigit() or len(data.phone) != 10:
        raise HTTPException(status_code=400, detail="Phone number must be 10 digits")
    if not data.whatsapp.isdigit() or len(data.whatsapp) != 10:
        raise HTTPException(status_code=400, detail="WhatsApp number must be 10 digits")
    
    doc = {
        "id": str(uuid.uuid4()),
        "name": data.name,
        "phone": data.phone,
        "whatsapp": data.whatsapp,
        "alternate_phone": data.alternate_phone,
        "photo_base64": data.photo_base64,
        "address": data.address,
        "experience": data.experience,
        "instagram_id": data.instagram_id,
        "facebook_id": data.facebook_id,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.electrician_registrations.insert_one(doc)
    return {"success": True, "message": "Registration submitted successfully!"}


# Get Contact Us (Module 12)
@api_router.get("/contact-us")
async def get_contact_us():
    contact = await db.contact_us.find_one({}, {"_id": 0})
    if not contact:
        return {"phone": "", "whatsapp": "", "email": "", "google_maps_link": ""}
    return contact


# Get Footer Box (Module 13)
@api_router.get("/footer-box")
async def get_footer_box():
    footer = await db.footer_box.find_one({}, {"_id": 0})
    if not footer:
        return {"box1_image": "", "box2_image": "", "box3_image": ""}
    return footer


# Get Module Spacing
@api_router.get("/module-spacing")
async def get_module_spacing():
    spacing = await db.module_spacing.find_one({}, {"_id": 0})
    if not spacing:
        return {
            "spacing_5_6": 64, "spacing_6_7": 32, "spacing_7_8": 32, "spacing_8_9": 32,
            "spacing_9_10": 32, "spacing_10_11": 32, "spacing_11_12": 32, "spacing_12_13": 32
        }
    return spacing


# Get Settings
@api_router.get("/settings")
async def get_settings():
    settings = await db.settings.find_one({}, {"_id": 0})
    if not settings:
        raise HTTPException(status_code=404, detail="Settings not found")
    if isinstance(settings.get('updated_at'), str):
        settings['updated_at'] = datetime.fromisoformat(settings['updated_at'])
    return settings


# Get Site Content
@api_router.get("/content")
async def get_content():
    content = await db.site_content.find_one({}, {"_id": 0})
    if not content:
        raise HTTPException(status_code=404, detail="Content not found")
    if isinstance(content.get('updated_at'), str):
        content['updated_at'] = datetime.fromisoformat(content['updated_at'])
    return content


# Get Material Grid Items
@api_router.get("/material-grid/{grid_number}")
async def get_material_grid(grid_number: int):
    items = await db.material_grid.find({"grid_number": grid_number}, {"_id": 0}).to_list(100)
    for item in items:
        if isinstance(item.get('created_at'), str):
            item['created_at'] = datetime.fromisoformat(item['created_at'])
    return items


# Get Testimonials
@api_router.get("/testimonials")
async def get_testimonials():
    testimonials = await db.testimonials.find({}, {"_id": 0}).sort("order", 1).to_list(100)
    for t in testimonials:
        if isinstance(t.get('created_at'), str):
            t['created_at'] = datetime.fromisoformat(t['created_at'])
    return testimonials


# Get Brand Logos
@api_router.get("/brands")
async def get_brands():
    brands = await db.brands.find({}, {"_id": 0}).sort([("row", 1), ("col", 1)]).to_list(100)
    for b in brands:
        if isinstance(b.get('created_at'), str):
            b['created_at'] = datetime.fromisoformat(b['created_at'])
    return brands


# Get Social Media Links
@api_router.get("/social-media")
async def get_social_media():
    links = await db.social_media.find({"enabled": True}, {"_id": 0}).sort("order", 1).to_list(10)
    for link in links:
        if isinstance(link.get('updated_at'), str):
            link['updated_at'] = datetime.fromisoformat(link['updated_at'])
    return links


# Get Description Box Image
@api_router.get("/description-box")
async def get_description_box():
    box = await db.description_box.find_one({}, {"_id": 0})
    if not box:
        return {"image_base64": ""}
    if isinstance(box.get('updated_at'), str):
        box['updated_at'] = datetime.fromisoformat(box['updated_at'])
    return box


# Get END Boxes
@api_router.get("/end-boxes")
async def get_end_boxes():
    boxes = await db.end_boxes.find({}, {"_id": 0}).sort("box_number", 1).to_list(3)
    for box in boxes:
        if isinstance(box.get('created_at'), str):
            box['created_at'] = datetime.fromisoformat(box['created_at'])
    return boxes


# Get Electrician Content
@api_router.get("/electrician-content")
async def get_electrician_content():
    content = await db.electrician_content.find_one({}, {"_id": 0})
    if not content:
        return {"latest_news": "", "meeting_updates": ""}
    if isinstance(content.get('updated_at'), str):
        content['updated_at'] = datetime.fromisoformat(content['updated_at'])
    return content


# Customer Enquiry Submission
@api_router.post("/enquiries")
async def create_enquiry(enquiry: EnquiryCreate):
    settings = await db.settings.find_one({})
    
    enquiry_obj = CustomerEnquiry(**enquiry.model_dump())
    doc = enquiry_obj.model_dump()
    doc['submitted_at'] = doc['submitted_at'].isoformat()
    await db.enquiries.insert_one(doc)
    
    # Create WhatsApp message
    whatsapp_message = f"*New Customer Enquiry*\n\nName: {enquiry.name}\nAge: {enquiry.age or 'N/A'}\nLocation: {enquiry.location or 'N/A'}\nDescription: {enquiry.description or 'N/A'}"
    
    whatsapp_link = ""
    if settings and settings.get('whatsapp_number'):
        whatsapp_link = create_whatsapp_link(settings['whatsapp_number'], whatsapp_message)
    
    return {
        "success": True,
        "message": "Thank you! Your enquiry has been submitted successfully. We will contact you soon.",
        "whatsapp_link": whatsapp_link
    }


# Electrician Registration
@api_router.post("/electricians/register")
async def register_electrician(
    name: str = Form(...),
    phone_number: str = Form(...),
    photo_base64: str = Form(...),
    age: Optional[int] = Form(None),
    experience: Optional[str] = Form(""),
    whatsapp_number: Optional[str] = Form(""),
    alternate_phone: Optional[str] = Form(""),
    residence_address: Optional[str] = Form(""),
    email: Optional[str] = Form(""),
    instagram_id: Optional[str] = Form(""),
    facebook_id: Optional[str] = Form("")
):
    # Validate phone number (10 digits)
    if len(phone_number.replace("+", "").replace(" ", "").replace("-", "")) != 10:
        raise HTTPException(status_code=400, detail="Phone number must be 10 digits")
    
    settings = await db.settings.find_one({})
    
    electrician = ElectricianRegistration(
        name=name,
        phone_number=phone_number,
        photo_base64=photo_base64,
        age=age,
        experience=experience,
        whatsapp_number=whatsapp_number,
        alternate_phone=alternate_phone,
        residence_address=residence_address,
        email=email,
        instagram_id=instagram_id,
        facebook_id=facebook_id
    )
    doc = electrician.model_dump()
    doc['submitted_at'] = doc['submitted_at'].isoformat()
    await db.electricians.insert_one(doc)
    
    # Create WhatsApp message
    whatsapp_message = f"*New Electrician Registration*\n\nName: {name}\nPhone: {phone_number}\nExperience: {experience or 'N/A'}\nLocation: {residence_address or 'N/A'}"
    
    whatsapp_link = ""
    if settings and settings.get('whatsapp_number'):
        whatsapp_link = create_whatsapp_link(settings['whatsapp_number'], whatsapp_message)
    
    return {
        "success": True,
        "message": "Data Submitted Successfully! Your registration is under review. We will contact you soon.",
        "whatsapp_link": whatsapp_link
    }


# ============= ADMIN ROUTES =============

# Admin Login
@api_router.post("/admin/login")
async def admin_login(credentials: AdminLogin):
    admin = await db.admin_users.find_one({"username": credentials.username})
    if not admin or not verify_password(credentials.password, admin['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    access_token = create_access_token(data={"sub": credentials.username})
    return TokenResponse(access_token=access_token)


# Header Bar CRUD
@api_router.get("/admin/header-bar")
async def admin_get_header_bar(admin: str = Depends(get_current_admin)):
    header = await db.header_bar.find_one({}, {"_id": 0})
    if not header:
        return {"image_base64": ""}
    return header

@api_router.put("/admin/header-bar")
async def update_header_bar(data: HeaderBarCreate, admin: str = Depends(get_current_admin)):
    header = HeaderBar(image_base64=data.image_base64)
    header.updated_at = datetime.now(timezone.utc)
    doc = header.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.header_bar.update_one({}, {"$set": doc}, upsert=True)
    return {"success": True, "message": "Header Bar image updated successfully!"}

@api_router.delete("/admin/header-bar")
async def delete_header_bar(admin: str = Depends(get_current_admin)):
    await db.header_bar.delete_many({})
    return {"success": True, "message": "Header Bar image deleted successfully!"}


# Social Media CRUD
@api_router.get("/admin/social-media")
async def admin_get_social_media(admin: str = Depends(get_current_admin)):
    social = await db.social_media_links.find_one({}, {"_id": 0})
    if not social:
        return {"facebook_link": "", "instagram_link": "", "whatsapp_link": ""}
    return social

@api_router.put("/admin/social-media")
async def update_social_media(data: SocialMediaUpdate, admin: str = Depends(get_current_admin)):
    social = SocialMedia(
        facebook_link=data.facebook_link,
        instagram_link=data.instagram_link,
        whatsapp_link=data.whatsapp_link
    )
    social.updated_at = datetime.now(timezone.utc)
    doc = social.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.social_media_links.update_one({}, {"$set": doc}, upsert=True)
    return {"success": True, "message": "Social Media links updated successfully!"}


# Material Grid CRUD
@api_router.get("/admin/material-grids")
async def admin_get_material_grids(admin: str = Depends(get_current_admin)):
    images = await db.material_grid_images.find({}, {"_id": 0}).to_list(100)
    return images

@api_router.post("/admin/material-grid")
async def add_material_grid_image(data: MaterialGridImageCreate, admin: str = Depends(get_current_admin)):
    # Check if image already exists for this slot
    existing = await db.material_grid_images.find_one({
        "grid_number": data.grid_number,
        "box_number": data.box_number,
        "slot_number": data.slot_number
    })
    
    image = MaterialGridImage(
        grid_number=data.grid_number,
        box_number=data.box_number,
        slot_number=data.slot_number,
        image_base64=data.image_base64
    )
    image.updated_at = datetime.now(timezone.utc)
    doc = image.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    
    if existing:
        await db.material_grid_images.update_one(
            {"grid_number": data.grid_number, "box_number": data.box_number, "slot_number": data.slot_number},
            {"$set": doc}
        )
    else:
        await db.material_grid_images.insert_one(doc)
    
    return {"success": True, "message": "Image uploaded successfully!"}

@api_router.delete("/admin/material-grid/{grid_number}/{box_number}/{slot_number}")
async def delete_material_grid_image(grid_number: int, box_number: int, slot_number: int, admin: str = Depends(get_current_admin)):
    await db.material_grid_images.delete_one({
        "grid_number": grid_number,
        "box_number": box_number,
        "slot_number": slot_number
    })
    return {"success": True, "message": "Image deleted successfully!"}


# Description Boxes CRUD (Module 5, 6, 8)
@api_router.get("/admin/description-boxes")
async def admin_get_description_boxes(admin: str = Depends(get_current_admin)):
    boxes = await db.description_boxes.find_one({}, {"_id": 0})
    if not boxes:
        return {
            "description_image": "", "description_visible": True,
            "description1_text": "", "description1_visible": True,
            "description1_font": "Arial", "description1_size": 18, "description1_align": "center",
            "description2_text": "", "description2_visible": True,
            "description2_font": "Arial", "description2_size": 18, "description2_align": "center"
        }
    return boxes

@api_router.put("/admin/description-boxes")
async def update_description_boxes(data: DescriptionBoxesUpdate, admin: str = Depends(get_current_admin)):
    boxes = DescriptionBoxes(
        description_image=data.description_image,
        description_visible=data.description_visible,
        description1_text=data.description1_text,
        description1_visible=data.description1_visible,
        description1_font=data.description1_font,
        description1_size=data.description1_size,
        description1_align=data.description1_align,
        description2_text=data.description2_text,
        description2_visible=data.description2_visible,
        description2_font=data.description2_font,
        description2_size=data.description2_size,
        description2_align=data.description2_align
    )
    boxes.updated_at = datetime.now(timezone.utc)
    doc = boxes.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.description_boxes.update_one({}, {"$set": doc}, upsert=True)
    return {"success": True, "message": "Description boxes updated successfully!"}


# Testimonials CRUD (Module 7)
@api_router.get("/admin/testimonials")
async def admin_get_testimonials(admin: str = Depends(get_current_admin)):
    testimonials = await db.testimonials.find({}, {"_id": 0}).sort("order", 1).to_list(12)
    return testimonials

@api_router.post("/admin/testimonial")
async def add_testimonial(data: TestimonialCreate, admin: str = Depends(get_current_admin)):
    count = await db.testimonials.count_documents({})
    if count >= 12:
        raise HTTPException(status_code=400, detail="Maximum 12 testimonials allowed")
    
    doc = {
        "id": str(uuid.uuid4()),
        "customer_name": data.customer_name,
        "review_text": data.review_text,
        "rating": data.rating,
        "image_base64": data.image_base64,
        "order": count,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.testimonials.insert_one(doc)
    return {"success": True, "message": "Testimonial added successfully!"}

@api_router.delete("/admin/testimonial/{testimonial_id}")
async def delete_testimonial(testimonial_id: str, admin: str = Depends(get_current_admin)):
    await db.testimonials.delete_one({"id": testimonial_id})
    return {"success": True, "message": "Testimonial deleted successfully!"}


# Brand Logos CRUD (Module 9)
@api_router.get("/admin/brand-logos")
async def admin_get_brand_logos(admin: str = Depends(get_current_admin)):
    logos = await db.brand_logos.find({}, {"_id": 0}).sort("order", 1).to_list(60)
    return logos

@api_router.post("/admin/brand-logo")
async def add_brand_logo(data: BrandLogoCreate, admin: str = Depends(get_current_admin)):
    count = await db.brand_logos.count_documents({})
    if count >= 60:
        raise HTTPException(status_code=400, detail="Maximum 60 brand logos allowed")
    
    logo = BrandLogo(
        image_base64=data.image_base64,
        name=data.name,
        order=count
    )
    doc = logo.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.brand_logos.insert_one(doc)
    return {"success": True, "message": "Brand logo added successfully!"}

@api_router.delete("/admin/brand-logo/{logo_id}")
async def delete_brand_logo(logo_id: str, admin: str = Depends(get_current_admin)):
    await db.brand_logos.delete_one({"id": logo_id})
    return {"success": True, "message": "Brand logo deleted successfully!"}


# Customer Enquiries Admin (Module 10)
@api_router.get("/admin/customer-enquiries")
async def admin_get_customer_enquiries(admin: str = Depends(get_current_admin)):
    enquiries = await db.customer_enquiries.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return enquiries

@api_router.delete("/admin/customer-enquiries/{enquiry_id}")
async def delete_customer_enquiry(enquiry_id: str, admin: str = Depends(get_current_admin)):
    result = await db.customer_enquiries.delete_one({"id": enquiry_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    return {"success": True, "message": "Enquiry deleted successfully!"}


# Electrician Registrations Admin (Module 11)
@api_router.get("/admin/electrician-registrations")
async def admin_get_electrician_registrations(admin: str = Depends(get_current_admin)):
    registrations = await db.electrician_registrations.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return registrations

@api_router.delete("/admin/electrician-registrations/{registration_id}")
async def delete_electrician_registration(registration_id: str, admin: str = Depends(get_current_admin)):
    result = await db.electrician_registrations.delete_one({"id": registration_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Registration not found")
    return {"success": True, "message": "Registration deleted successfully!"}


# Contact Us CRUD (Module 12)
@api_router.get("/admin/contact-us")
async def admin_get_contact_us(admin: str = Depends(get_current_admin)):
    contact = await db.contact_us.find_one({}, {"_id": 0})
    if not contact:
        return {"phone": "", "whatsapp": "", "email": "", "google_maps_link": ""}
    return contact

@api_router.put("/admin/contact-us")
async def update_contact_us(data: ContactUsUpdate, admin: str = Depends(get_current_admin)):
    contact = ContactUs(phone=data.phone, whatsapp=data.whatsapp, email=data.email, google_maps_link=data.google_maps_link)
    contact.updated_at = datetime.now(timezone.utc)
    doc = contact.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.contact_us.update_one({}, {"$set": doc}, upsert=True)
    return {"success": True, "message": "Contact info updated successfully!"}


# Footer Box CRUD (Module 13)
@api_router.get("/admin/footer-box")
async def admin_get_footer_box(admin: str = Depends(get_current_admin)):
    footer = await db.footer_box.find_one({}, {"_id": 0})
    if not footer:
        return {"box1_image": "", "box2_image": "", "box3_image": ""}
    return footer

@api_router.put("/admin/footer-box")
async def update_footer_box(data: FooterBoxUpdate, admin: str = Depends(get_current_admin)):
    footer = FooterBox(box1_image=data.box1_image, box2_image=data.box2_image, box3_image=data.box3_image)
    footer.updated_at = datetime.now(timezone.utc)
    doc = footer.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.footer_box.update_one({}, {"$set": doc}, upsert=True)
    return {"success": True, "message": "Footer box updated successfully!"}


# Module Spacing CRUD
@api_router.get("/admin/module-spacing")
async def admin_get_module_spacing(admin: str = Depends(get_current_admin)):
    spacing = await db.module_spacing.find_one({}, {"_id": 0})
    if not spacing:
        return {
            "spacing_5_6": 64, "spacing_6_7": 32, "spacing_7_8": 32, "spacing_8_9": 32,
            "spacing_9_10": 32, "spacing_10_11": 32, "spacing_11_12": 32, "spacing_12_13": 32
        }
    return spacing

@api_router.put("/admin/module-spacing")
async def update_module_spacing(data: ModuleSpacingUpdate, admin: str = Depends(get_current_admin)):
    doc = data.model_dump()
    await db.module_spacing.update_one({}, {"$set": doc}, upsert=True)
    return {"success": True, "message": "Module spacing updated successfully!"}


# Update Settings
@api_router.put("/admin/settings")
async def update_settings(settings: Settings, admin: str = Depends(get_current_admin)):
    settings.updated_at = datetime.now(timezone.utc)
    doc = settings.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.settings.update_one({}, {"$set": doc}, upsert=True)
    return {"success": True}


# Update Content
@api_router.put("/admin/content")
async def update_content(content: SiteContent, admin: str = Depends(get_current_admin)):
    content.updated_at = datetime.now(timezone.utc)
    doc = content.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.site_content.update_one({}, {"$set": doc}, upsert=True)
    return {"success": True, "message": "Content updated successfully!"}


# Description Box Image CRUD
@api_router.get("/admin/description-box")
async def admin_get_description_box(admin: str = Depends(get_current_admin)):
    box = await db.description_box.find_one({}, {"_id": 0})
    if not box:
        return {"image_base64": ""}
    return box

@api_router.put("/admin/description-box")
async def update_description_box(data: DescriptionBoxImageCreate, admin: str = Depends(get_current_admin)):
    box = DescriptionBoxImage(image_base64=data.image_base64)
    box.updated_at = datetime.now(timezone.utc)
    doc = box.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.description_box.update_one({}, {"$set": doc}, upsert=True)
    return {"success": True, "message": "Description Box image updated successfully!"}

@api_router.delete("/admin/description-box")
async def delete_description_box(admin: str = Depends(get_current_admin)):
    await db.description_box.delete_many({})
    return {"success": True, "message": "Description Box image deleted successfully!"}


# Material Grid CRUD
@api_router.post("/admin/material-grid")
async def create_material_grid_item(item: MaterialGridCreate, admin: str = Depends(get_current_admin)):
    item_obj = MaterialGridItem(**item.model_dump())
    doc = item_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.material_grid.insert_one(doc)
    return {"success": True}

@api_router.delete("/admin/material-grid/{item_id}")
async def delete_material_grid_item(item_id: str, admin: str = Depends(get_current_admin)):
    result = await db.material_grid.delete_one({"id": item_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"success": True}


# Testimonials CRUD
@api_router.post("/admin/testimonials")
async def create_testimonial(testimonial: TestimonialCreate, admin: str = Depends(get_current_admin)):
    testimonial_obj = Testimonial(**testimonial.model_dump())
    doc = testimonial_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.testimonials.insert_one(doc)
    return {"success": True}

@api_router.put("/admin/testimonials/{testimonial_id}")
async def update_testimonial(testimonial_id: str, testimonial: TestimonialCreate, admin: str = Depends(get_current_admin)):
    doc = testimonial.model_dump()
    result = await db.testimonials.update_one({"id": testimonial_id}, {"$set": doc})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Testimonial not found")
    return {"success": True}

@api_router.delete("/admin/testimonials/{testimonial_id}")
async def delete_testimonial(testimonial_id: str, admin: str = Depends(get_current_admin)):
    result = await db.testimonials.delete_one({"id": testimonial_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Testimonial not found")
    return {"success": True}


# Social Media CRUD
@api_router.get("/admin/social-media")
async def get_all_social_media(admin: str = Depends(get_current_admin)):
    links = await db.social_media.find({}, {"_id": 0}).sort("order", 1).to_list(10)
    for link in links:
        if isinstance(link.get('updated_at'), str):
            link['updated_at'] = datetime.fromisoformat(link['updated_at'])
    return links

@api_router.post("/admin/social-media")
async def create_social_media(link: SocialMediaCreate, admin: str = Depends(get_current_admin)):
    link_obj = SocialMediaLinks(**link.model_dump())
    doc = link_obj.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.social_media.insert_one(doc)
    return {"success": True}

@api_router.put("/admin/social-media/{link_id}")
async def update_social_media(link_id: str, link: SocialMediaCreate, admin: str = Depends(get_current_admin)):
    doc = link.model_dump()
    doc['updated_at'] = datetime.now(timezone.utc).isoformat()
    result = await db.social_media.update_one({"id": link_id}, {"$set": doc})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Social media link not found")
    return {"success": True}

@api_router.delete("/admin/social-media/{link_id}")
async def delete_social_media(link_id: str, admin: str = Depends(get_current_admin)):
    result = await db.social_media.delete_one({"id": link_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Social media link not found")
    return {"success": True}


# END Boxes CRUD
@api_router.post("/admin/end-boxes")
async def create_end_box(box: EndBoxCreate, admin: str = Depends(get_current_admin)):
    box_obj = EndBox(**box.model_dump())
    doc = box_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.end_boxes.insert_one(doc)
    return {"success": True}

@api_router.put("/admin/end-boxes/{box_id}")
async def update_end_box(box_id: str, box: EndBoxCreate, admin: str = Depends(get_current_admin)):
    doc = box.model_dump()
    result = await db.end_boxes.update_one({"id": box_id}, {"$set": doc})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="END box not found")
    return {"success": True}

@api_router.delete("/admin/end-boxes/{box_id}")
async def delete_end_box(box_id: str, admin: str = Depends(get_current_admin)):
    result = await db.end_boxes.delete_one({"id": box_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="END box not found")
    return {"success": True}


# Update Electrician Content
@api_router.put("/admin/electrician-content")
async def update_electrician_content(content: ElectricianContent, admin: str = Depends(get_current_admin)):
    content.updated_at = datetime.now(timezone.utc)
    doc = content.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.electrician_content.update_one({}, {"$set": doc}, upsert=True)
    return {"success": True}


# Get All Enquiries
@api_router.get("/admin/enquiries")
async def get_all_enquiries(admin: str = Depends(get_current_admin)):
    enquiries = await db.enquiries.find({}, {"_id": 0}).sort("submitted_at", -1).to_list(1000)
    for enq in enquiries:
        if isinstance(enq.get('submitted_at'), str):
            enq['submitted_at'] = datetime.fromisoformat(enq['submitted_at'])
    return enquiries

@api_router.put("/admin/enquiries/{enquiry_id}")
async def update_enquiry_status(enquiry_id: str, status: str, admin: str = Depends(get_current_admin)):
    result = await db.enquiries.update_one({"id": enquiry_id}, {"$set": {"status": status}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    return {"success": True}


# Get Pending Electricians
@api_router.get("/admin/electricians/pending")
async def get_pending_electricians(admin: str = Depends(get_current_admin)):
    electricians = await db.electricians.find({"status": "pending"}, {"_id": 0}).sort("submitted_at", -1).to_list(1000)
    for elec in electricians:
        if isinstance(elec.get('submitted_at'), str):
            elec['submitted_at'] = datetime.fromisoformat(elec['submitted_at'])
    return electricians

# Get Approved Electricians
@api_router.get("/admin/electricians/approved")
async def get_approved_electricians(admin: str = Depends(get_current_admin)):
    electricians = await db.electricians.find({"status": "approved"}, {"_id": 0}).sort("reviewed_at", -1).to_list(1000)
    for elec in electricians:
        if isinstance(elec.get('submitted_at'), str):
            elec['submitted_at'] = datetime.fromisoformat(elec['submitted_at'])
        if elec.get('reviewed_at') and isinstance(elec['reviewed_at'], str):
            elec['reviewed_at'] = datetime.fromisoformat(elec['reviewed_at'])
    return electricians

# Approve/Reject Electrician
@api_router.put("/admin/electricians/{electrician_id}/status")
async def update_electrician_status(
    electrician_id: str,
    status: str,
    notes: Optional[str] = "",
    admin: str = Depends(get_current_admin)
):
    if status not in ["approved", "rejected"]:
        raise HTTPException(status_code=400, detail="Invalid status")
    result = await db.electricians.update_one(
        {"id": electrician_id},
        {"$set": {
            "status": status,
            "reviewed_at": datetime.now(timezone.utc).isoformat(),
            "notes": notes
        }}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Electrician not found")
    return {"success": True}


# Dashboard Stats
@api_router.get("/admin/stats")
async def get_dashboard_stats(admin: str = Depends(get_current_admin)):
    total_enquiries = await db.enquiries.count_documents({})
    new_enquiries = await db.enquiries.count_documents({"status": "new"})
    pending_electricians = await db.electricians.count_documents({"status": "pending"})
    approved_electricians = await db.electricians.count_documents({"status": "approved"})
    
    return {
        "total_enquiries": total_enquiries,
        "new_enquiries": new_enquiries,
        "pending_electricians": pending_electricians,
        "approved_electricians": approved_electricians
    }


# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def startup_event():
    await initialize_default_data()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
