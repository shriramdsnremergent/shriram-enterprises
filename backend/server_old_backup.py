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
import base64
from PIL import Image
from io import BytesIO

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET', 'shriram-enterprises-secret-key-2025')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440  # 24 hours

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()


# ============= MODELS =============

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
    # Module 1 - Logo Box
    logo_base64: Optional[str] = ""
    # Module 2 - Center Module
    center_module_text: str
    center_module_size: int = 100  # Percentage: 75, 100, 125
    # Small text box below Module 2
    small_text_box: Optional[str] = ""
    # Bottom Box
    bottom_box_image: Optional[str] = ""
    # Contact & Social
    contact_phone: str
    contact_email: str
    contact_address: str
    youtube_link: Optional[str] = ""
    instagram_link: Optional[str] = ""
    facebook_link: Optional[str] = ""
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# Customer Enquiry Models
class CustomerEnquiry(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone: str
    email: Optional[str] = ""
    product_interest: Optional[str] = ""
    message: Optional[str] = ""
    status: str = "new"  # new, contacted, closed
    submitted_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class EnquiryCreate(BaseModel):
    name: str
    phone: str
    email: Optional[str] = ""
    product_interest: Optional[str] = ""
    message: Optional[str] = ""


# Electrician Registration Models
class ElectricianRegistration(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone_number: str
    whatsapp_number: str
    alternate_phone: str
    photo_base64: str  # Base64 encoded photo
    age: Optional[int] = None
    address: Optional[str] = ""
    email: Optional[str] = ""
    instagram_id: Optional[str] = ""
    experience_years: Optional[int] = None
    status: str = "pending"  # pending, approved, rejected
    submitted_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    reviewed_at: Optional[datetime] = None
    notes: Optional[str] = ""


# Testimonial Models
class Testimonial(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_name: str
    review_text: str
    rating: int = 5
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TestimonialCreate(BaseModel):
    customer_name: str
    review_text: str
    rating: int = 5


# Blog Post Models
class BlogPost(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    content: str
    image_base64: Optional[str] = ""
    video_url: Optional[str] = ""
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BlogPostCreate(BaseModel):
    title: str
    content: str
    image_base64: Optional[str] = ""
    video_url: Optional[str] = ""
    is_active: bool = True


# Brand Models
class Brand(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    logo_base64: str
    order: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BrandCreate(BaseModel):
    name: str
    logo_base64: str
    order: int = 0


# Product Showcase Models
class ProductShowcase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    image_base64: str
    order: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProductShowcaseCreate(BaseModel):
    title: str
    image_base64: str
    order: int = 0


# Grid Box Models (Left and Right side boxes)
class GridBox(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    image_base64: str
    position: str  # "left" or "right"
    order: int = 0  # 0-4 for 5 boxes
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class GridBoxCreate(BaseModel):
    image_base64: str
    position: str
    order: int = 0


# ============= HELPER FUNCTIONS =============

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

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


# ============= INITIALIZE DEFAULT DATA =============

async def initialize_default_data():
    # Create default admin user if not exists
    admin = await db.admin_users.find_one({"username": "admin"})
    if not admin:
        default_admin = AdminUser(
            username="admin",
            password_hash=hash_password("admin123")
        )
        doc = default_admin.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.admin_users.insert_one(doc)
        print("Default admin user created: admin/admin123")
    
    # Create default content if not exists
    content = await db.site_content.find_one({})
    if not content:
        default_content = SiteContent(
            logo_base64="",
            center_module_text="At Shri Ram Enterprises, we bring the warmth of a neighbourhood store with the trust of a 40-year legacy. From switches and wires to lighting and home essentials, every product is carefully selected to ensure quality and long-lasting performance. Whether you're setting up a new home, upgrading your space, or seeking expert guidance, our team is always here with honest support. Step in once and experience the service, variety, and reliability our customers love — that's why we're known as The Electrical Super Market.",
            center_module_size=100,
            small_text_box="",
            bottom_box_image="",
            contact_phone="+91 9876543210",
            contact_email="info@shriramenterprises.com",
            contact_address="123 Main Street, Mumbai, Maharashtra 400001",
            youtube_link="https://youtube.com",
            instagram_link="https://instagram.com",
            facebook_link="https://facebook.com"
        )
        doc = default_content.model_dump()
        doc['updated_at'] = doc['updated_at'].isoformat()
        await db.site_content.insert_one(doc)
        print("Default content created")


# ============= PUBLIC ROUTES =============

@api_router.get("/")
async def root():
    return {"message": "ShriRam Enterprises API"}


# Get Site Content
@api_router.get("/content", response_model=SiteContent)
async def get_content():
    content = await db.site_content.find_one({}, {"_id": 0})
    if not content:
        raise HTTPException(status_code=404, detail="Content not found")
    if isinstance(content.get('updated_at'), str):
        content['updated_at'] = datetime.fromisoformat(content['updated_at'])
    return content


# Customer Enquiry
@api_router.post("/enquiries", response_model=CustomerEnquiry)
async def create_enquiry(enquiry: EnquiryCreate):
    enquiry_obj = CustomerEnquiry(**enquiry.model_dump())
    doc = enquiry_obj.model_dump()
    doc['submitted_at'] = doc['submitted_at'].isoformat()
    await db.enquiries.insert_one(doc)
    return enquiry_obj


# Electrician Registration
@api_router.post("/electricians/register")
async def register_electrician(
    name: str = Form(...),
    phone_number: str = Form(...),
    whatsapp_number: str = Form(...),
    alternate_phone: str = Form(...),
    photo_base64: str = Form(...),
    age: Optional[int] = Form(None),
    address: Optional[str] = Form(""),
    email: Optional[str] = Form(""),
    instagram_id: Optional[str] = Form(""),
    experience_years: Optional[int] = Form(None)
):
    electrician = ElectricianRegistration(
        name=name,
        phone_number=phone_number,
        whatsapp_number=whatsapp_number,
        alternate_phone=alternate_phone,
        photo_base64=photo_base64,
        age=age,
        address=address,
        email=email,
        instagram_id=instagram_id,
        experience_years=experience_years
    )
    doc = electrician.model_dump()
    doc['submitted_at'] = doc['submitted_at'].isoformat()
    await db.electricians.insert_one(doc)
    return {"success": True, "message": "Data Submitted Successfully! Your registration is under review. We will contact you soon."}


# Get Testimonials
@api_router.get("/testimonials", response_model=List[Testimonial])
async def get_testimonials():
    testimonials = await db.testimonials.find({}, {"_id": 0}).to_list(100)
    for t in testimonials:
        if isinstance(t.get('created_at'), str):
            t['created_at'] = datetime.fromisoformat(t['created_at'])
    return testimonials


# Get Blog Posts
@api_router.get("/blog", response_model=List[BlogPost])
async def get_blog_posts():
    posts = await db.blog_posts.find({"is_active": True}, {"_id": 0}).sort("created_at", -1).to_list(100)
    for post in posts:
        if isinstance(post.get('created_at'), str):
            post['created_at'] = datetime.fromisoformat(post['created_at'])
        if isinstance(post.get('updated_at'), str):
            post['updated_at'] = datetime.fromisoformat(post['updated_at'])
    return posts


# Get Brands
@api_router.get("/brands", response_model=List[Brand])
async def get_brands():
    brands = await db.brands.find({}, {"_id": 0}).sort("order", 1).to_list(100)
    for brand in brands:
        if isinstance(brand.get('created_at'), str):
            brand['created_at'] = datetime.fromisoformat(brand['created_at'])
    return brands


# Get Product Showcase
@api_router.get("/products", response_model=List[ProductShowcase])
async def get_products():
    products = await db.products.find({}, {"_id": 0}).sort("order", 1).to_list(100)
    for product in products:
        if isinstance(product.get('created_at'), str):
            product['created_at'] = datetime.fromisoformat(product['created_at'])
    return products


# Get Grid Boxes
@api_router.get("/gridboxes", response_model=List[GridBox])
async def get_grid_boxes():
    boxes = await db.grid_boxes.find({}, {"_id": 0}).sort("order", 1).to_list(100)
    for box in boxes:
        if isinstance(box.get('created_at'), str):
            box['created_at'] = datetime.fromisoformat(box['created_at'])
    return boxes


# ============= ADMIN ROUTES =============

# Admin Login
@api_router.post("/admin/login", response_model=TokenResponse)
async def admin_login(credentials: AdminLogin):
    admin = await db.admin_users.find_one({"username": credentials.username})
    if not admin or not verify_password(credentials.password, admin['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    
    access_token = create_access_token(data={"sub": credentials.username})
    return TokenResponse(access_token=access_token)


# Update Content (Admin)
@api_router.put("/admin/content", response_model=SiteContent)
async def update_content(content: SiteContent, admin: str = Depends(get_current_admin)):
    content.updated_at = datetime.now(timezone.utc)
    doc = content.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.site_content.update_one({}, {"$set": doc}, upsert=True)
    return content


# Get All Enquiries (Admin)
@api_router.get("/admin/enquiries", response_model=List[CustomerEnquiry])
async def get_all_enquiries(admin: str = Depends(get_current_admin)):
    enquiries = await db.enquiries.find({}, {"_id": 0}).sort("submitted_at", -1).to_list(1000)
    for enq in enquiries:
        if isinstance(enq.get('submitted_at'), str):
            enq['submitted_at'] = datetime.fromisoformat(enq['submitted_at'])
    return enquiries


# Update Enquiry Status (Admin)
@api_router.put("/admin/enquiries/{enquiry_id}")
async def update_enquiry_status(enquiry_id: str, status: str, admin: str = Depends(get_current_admin)):
    result = await db.enquiries.update_one({"id": enquiry_id}, {"$set": {"status": status}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    return {"success": True}


# Get Pending Electricians (Admin)
@api_router.get("/admin/electricians/pending", response_model=List[ElectricianRegistration])
async def get_pending_electricians(admin: str = Depends(get_current_admin)):
    electricians = await db.electricians.find({"status": "pending"}, {"_id": 0}).sort("submitted_at", -1).to_list(1000)
    for elec in electricians:
        if isinstance(elec.get('submitted_at'), str):
            elec['submitted_at'] = datetime.fromisoformat(elec['submitted_at'])
        if elec.get('reviewed_at') and isinstance(elec['reviewed_at'], str):
            elec['reviewed_at'] = datetime.fromisoformat(elec['reviewed_at'])
    return electricians


# Get Approved Electricians (Admin)
@api_router.get("/admin/electricians/approved", response_model=List[ElectricianRegistration])
async def get_approved_electricians(admin: str = Depends(get_current_admin)):
    electricians = await db.electricians.find({"status": "approved"}, {"_id": 0}).sort("reviewed_at", -1).to_list(1000)
    for elec in electricians:
        if isinstance(elec.get('submitted_at'), str):
            elec['submitted_at'] = datetime.fromisoformat(elec['submitted_at'])
        if elec.get('reviewed_at') and isinstance(elec['reviewed_at'], str):
            elec['reviewed_at'] = datetime.fromisoformat(elec['reviewed_at'])
    return electricians


# Approve/Reject Electrician (Admin)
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


# Testimonials CRUD (Admin)
@api_router.post("/admin/testimonials", response_model=Testimonial)
async def create_testimonial(testimonial: TestimonialCreate, admin: str = Depends(get_current_admin)):
    testimonial_obj = Testimonial(**testimonial.model_dump())
    doc = testimonial_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.testimonials.insert_one(doc)
    return testimonial_obj

@api_router.put("/admin/testimonials/{testimonial_id}", response_model=Testimonial)
async def update_testimonial(testimonial_id: str, testimonial: TestimonialCreate, admin: str = Depends(get_current_admin)):
    doc = testimonial.model_dump()
    result = await db.testimonials.update_one({"id": testimonial_id}, {"$set": doc})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Testimonial not found")
    updated = await db.testimonials.find_one({"id": testimonial_id}, {"_id": 0})
    if isinstance(updated.get('created_at'), str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'])
    return updated

@api_router.delete("/admin/testimonials/{testimonial_id}")
async def delete_testimonial(testimonial_id: str, admin: str = Depends(get_current_admin)):
    result = await db.testimonials.delete_one({"id": testimonial_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Testimonial not found")
    return {"success": True}


# Blog Posts CRUD (Admin)
@api_router.post("/admin/blog", response_model=BlogPost)
async def create_blog_post(post: BlogPostCreate, admin: str = Depends(get_current_admin)):
    blog_obj = BlogPost(**post.model_dump())
    doc = blog_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.blog_posts.insert_one(doc)
    return blog_obj

@api_router.get("/admin/blog", response_model=List[BlogPost])
async def get_all_blog_posts(admin: str = Depends(get_current_admin)):
    posts = await db.blog_posts.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    for post in posts:
        if isinstance(post.get('created_at'), str):
            post['created_at'] = datetime.fromisoformat(post['created_at'])
        if isinstance(post.get('updated_at'), str):
            post['updated_at'] = datetime.fromisoformat(post['updated_at'])
    return posts

@api_router.put("/admin/blog/{post_id}", response_model=BlogPost)
async def update_blog_post(post_id: str, post: BlogPostCreate, admin: str = Depends(get_current_admin)):
    doc = post.model_dump()
    doc['updated_at'] = datetime.now(timezone.utc).isoformat()
    result = await db.blog_posts.update_one({"id": post_id}, {"$set": doc})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Blog post not found")
    updated = await db.blog_posts.find_one({"id": post_id}, {"_id": 0})
    if isinstance(updated.get('created_at'), str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'])
    if isinstance(updated.get('updated_at'), str):
        updated['updated_at'] = datetime.fromisoformat(updated['updated_at'])
    return updated

@api_router.delete("/admin/blog/{post_id}")
async def delete_blog_post(post_id: str, admin: str = Depends(get_current_admin)):
    result = await db.blog_posts.delete_one({"id": post_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Blog post not found")
    return {"success": True}


# Brands CRUD (Admin)
@api_router.post("/admin/brands", response_model=Brand)
async def create_brand(brand: BrandCreate, admin: str = Depends(get_current_admin)):
    brand_obj = Brand(**brand.model_dump())
    doc = brand_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.brands.insert_one(doc)
    return brand_obj

@api_router.delete("/admin/brands/{brand_id}")
async def delete_brand(brand_id: str, admin: str = Depends(get_current_admin)):
    result = await db.brands.delete_one({"id": brand_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Brand not found")
    return {"success": True}


# Products CRUD (Admin)
@api_router.post("/admin/products", response_model=ProductShowcase)
async def create_product(product: ProductShowcaseCreate, admin: str = Depends(get_current_admin)):
    product_obj = ProductShowcase(**product.model_dump())
    doc = product_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.products.insert_one(doc)
    return product_obj

@api_router.delete("/admin/products/{product_id}")
async def delete_product(product_id: str, admin: str = Depends(get_current_admin)):
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"success": True}


# Grid Boxes CRUD (Admin)
@api_router.post("/admin/gridboxes", response_model=GridBox)
async def create_grid_box(box: GridBoxCreate, admin: str = Depends(get_current_admin)):
    box_obj = GridBox(**box.model_dump())
    doc = box_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.grid_boxes.insert_one(doc)
    return box_obj

@api_router.delete("/admin/gridboxes/{box_id}")
async def delete_grid_box(box_id: str, admin: str = Depends(get_current_admin)):
    result = await db.grid_boxes.delete_one({"id": box_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Grid box not found")
    return {"success": True}


# Dashboard Stats (Admin)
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


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def startup_event():
    await initialize_default_data()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
