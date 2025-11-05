// Frontend validation utilities
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export const validatePhone = (phone) => {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/
  return phoneRegex.test(phone.replace(/\s/g, ''))
}

export const validateURL = (url) => {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

export const validateGPA = (gpa) => {
  const num = parseFloat(gpa)
  return !isNaN(num) && num >= 0 && num <= 4
}

export const validateYear = (year) => {
  const num = parseInt(year)
  return !isNaN(num) && num >= 1950 && num <= 2050
}

export const validateRequired = (value) => {
  return value && value.toString().trim().length > 0
}

export const validateLength = (value, min = 0, max = Infinity) => {
  const length = value ? value.toString().trim().length : 0
  return length >= min && length <= max
}

// Profile validation functions
export const validateBasicInfo = (basicInfo) => {
  const errors = {}

  if (!validateRequired(basicInfo.name)) {
    errors.name = 'Name is required'
  } else if (!validateLength(basicInfo.name, 2, 100)) {
    errors.name = 'Name must be between 2 and 100 characters'
  }

  if (basicInfo.profile?.phone && !validatePhone(basicInfo.profile.phone)) {
    errors.phone = 'Please enter a valid phone number'
  }

  if (basicInfo.profile?.website && !validateURL(basicInfo.profile.website)) {
    errors.website = 'Please enter a valid website URL'
  }

  if (basicInfo.profile?.linkedin && !validateURL(basicInfo.profile.linkedin)) {
    errors.linkedin = 'Please enter a valid LinkedIn URL'
  }

  if (basicInfo.profile?.github && !validateURL(basicInfo.profile.github)) {
    errors.github = 'Please enter a valid GitHub URL'
  }

  if (basicInfo.profile?.bio && !validateLength(basicInfo.profile.bio, 0, 500)) {
    errors.bio = 'Bio must be less than 500 characters'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

export const validateEducation = (education) => {
  const errors = {}

  if (education.profile?.education?.gpa && !validateGPA(education.profile.education.gpa)) {
    errors.gpa = 'GPA must be between 0 and 4'
  }

  if (education.profile?.education?.graduationYear && !validateYear(education.profile.education.graduationYear)) {
    errors.graduationYear = 'Please enter a valid graduation year'
  }

  if (education.profile?.education?.institution && !validateLength(education.profile.education.institution, 0, 200)) {
    errors.institution = 'Institution name must be less than 200 characters'
  }

  if (education.profile?.education?.major && !validateLength(education.profile.education.major, 0, 100)) {
    errors.major = 'Major must be less than 100 characters'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

export const validateProject = (project) => {
  const errors = {}

  if (!validateRequired(project.title)) {
    errors.title = 'Project title is required'
  } else if (!validateLength(project.title, 1, 200)) {
    errors.title = 'Project title must be between 1 and 200 characters'
  }

  if (project.description && !validateLength(project.description, 0, 1000)) {
    errors.description = 'Project description must be less than 1000 characters'
  }

  if (project.url && !validateURL(project.url)) {
    errors.url = 'Please enter a valid project URL'
  }

  if (project.githubUrl && !validateURL(project.githubUrl)) {
    errors.githubUrl = 'Please enter a valid GitHub URL'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

export const validateCertification = (certification) => {
  const errors = {}

  if (!validateRequired(certification.name)) {
    errors.name = 'Certification name is required'
  } else if (!validateLength(certification.name, 1, 200)) {
    errors.name = 'Certification name must be between 1 and 200 characters'
  }

  if (!validateRequired(certification.issuer)) {
    errors.issuer = 'Issuer is required'
  } else if (!validateLength(certification.issuer, 1, 100)) {
    errors.issuer = 'Issuer must be between 1 and 100 characters'
  }

  if (certification.url && !validateURL(certification.url)) {
    errors.url = 'Please enter a valid URL'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}